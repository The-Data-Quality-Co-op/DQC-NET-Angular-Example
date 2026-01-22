using System.Net.Http.Json;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);
_ = DqcHelpers.LoadApiKey(builder.Environment.ContentRootPath);

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

builder.Services.AddHttpClient();

var app = builder.Build();

app.UseCors();

app.MapGet("/", () => Results.Redirect("/api/health"));

app.MapGet("/api/health", () => Results.Ok(new { status = "ok" }));

app.MapGet("/api/toolbox", async (IHttpClientFactory httpClientFactory) =>
{
    var apiKey = DqcHelpers.GetDqcApiKey();
    if (string.IsNullOrWhiteSpace(apiKey))
    {
        return Results.Problem("DQC_API_KEY not configured", statusCode: 500);
    }

    var toolboxUrl = $"https://api.dqco-op.com/tools/toolbox/{apiKey}";
    var client = httpClientFactory.CreateClient();
    var response = await client.GetAsync(toolboxUrl);

    if (!response.IsSuccessStatusCode)
    {
        return Results.Problem(
            $"Failed to fetch DQC toolbox (status {(int)response.StatusCode}).",
            statusCode: (int)response.StatusCode
        );
    }

    var script = await response.Content.ReadAsStringAsync();
    var contentType = response.Content.Headers.ContentType?.ToString() ?? "application/javascript";

    return Results.Text(script, contentType);
});

app.MapGet("/api/toolbox-legacy.js", async (IHttpClientFactory httpClientFactory) =>
{
    var apiKey = DqcHelpers.GetDqcApiKey();
    if (string.IsNullOrWhiteSpace(apiKey))
    {
        return Results.Problem("DQC_API_KEY not configured", statusCode: 500);
    }

    var toolboxUrl = $"https://api.dqco-op.com/tools/toolbox/{apiKey}";
    var client = httpClientFactory.CreateClient();
    var response = await client.GetAsync(toolboxUrl);

    if (!response.IsSuccessStatusCode)
    {
        return Results.Problem(
            $"Failed to fetch DQC toolbox (status {(int)response.StatusCode}).",
            statusCode: (int)response.StatusCode
        );
    }

    var script = await response.Content.ReadAsStringAsync();

    // Convert ESM export into a classic global script for Angular 6-era apps.
    // The toolbox we receive ends with: export{DQCToolBox};
    // That statement is invalid in a classic script, so we strip it and assign to window.
    script = System.Text.RegularExpressions.Regex.Replace(
        script,
        @"\s*export\s*\{\s*DQCToolBox\s*\}\s*;?\s*$",
        "",
        System.Text.RegularExpressions.RegexOptions.CultureInvariant
    );

    script += "\n;try{window.DQCToolBox=DQCToolBox;}catch(e){}\n";

    return Results.Text(script, "application/javascript");
});

app.MapPost("/api/route", async (RouteRequest payload, IHttpClientFactory httpClientFactory, HttpContext ctx) =>
{
    var apiKey = DqcHelpers.GetDqcApiKey();
    if (string.IsNullOrWhiteSpace(apiKey))
    {
        return Results.Problem("DQC_API_KEY not configured", statusCode: 500);
    }

    if (string.IsNullOrWhiteSpace(payload.RequestId))
    {
        return Results.BadRequest("requestId is required");
    }

    var client = httpClientFactory.CreateClient();
    var dqcUrl = $"https://api.dqco-op.com/tools/request/{payload.RequestId}";

    using var request = new HttpRequestMessage(HttpMethod.Get, dqcUrl);
    request.Headers.Accept.ParseAdd("application/json");
    request.Headers.Add("Authorization", $"apikey {apiKey}");

    var response = await client.SendAsync(request);

    if (!response.IsSuccessStatusCode)
    {
        var errorBody = await response.Content.ReadAsStringAsync();
        ctx.RequestServices
            .GetRequiredService<ILoggerFactory>()
            .CreateLogger("DQC")
            .LogWarning("DQC API failure {Status} for {RequestId}. Body: {Body}", (int)response.StatusCode, payload.RequestId, DqcHelpers.Truncate(errorBody, 2000));

        return Results.Problem(
            $"DQC data fetch failed with status {(int)response.StatusCode}.",
            statusCode: (int)response.StatusCode
        );
    }

    var rawJson = await response.Content.ReadAsStringAsync();
    var logger = ctx.RequestServices
        .GetRequiredService<ILoggerFactory>()
        .CreateLogger("DQC");

    logger.LogInformation("DQC API success for {RequestId}. Body: {Body}", payload.RequestId, DqcHelpers.Truncate(rawJson, 4000));
    Console.WriteLine($"[DQC] {DateTime.UtcNow:o} RequestId={payload.RequestId} Body={DqcHelpers.Truncate(rawJson, 4000)}");

    var data = System.Text.Json.JsonSerializer.Deserialize<DqcPayload>(rawJson);
    var deviceScore = data?.DeviceScore ?? 0;
    var deviceFailures = data?.DeviceFailures ?? Array.Empty<string>();
    var dataTrustScore = data?.DataTrustScore;
    var persona = data?.Persona;

    if (deviceScore > 10)
    {
        return Results.Ok(new RouteDecision("success", deviceScore, deviceFailures, dataTrustScore, persona, rawJson));
    }

    return Results.Ok(new RouteDecision("blocked", deviceScore, deviceFailures, dataTrustScore, persona, rawJson));
});

app.Run();

record RouteRequest(
    [property: JsonPropertyName("requestId")] string RequestId,
    [property: JsonPropertyName("surveyId")] string SurveyId);

record RouteDecision(
    [property: JsonPropertyName("action")] string Action,
    [property: JsonPropertyName("deviceScore")] double? DeviceScore = null,
    [property: JsonPropertyName("deviceFailures")] string[]? DeviceFailures = null,
    [property: JsonPropertyName("dataTrustScore")] double? DataTrustScore = null,
    [property: JsonPropertyName("persona")] string? Persona = null,
    [property: JsonPropertyName("rawBody")] string? RawBody = null);

sealed class DqcPayload
{
    [JsonPropertyName("deviceScore")]
    public double? DeviceScore { get; set; }

    [JsonPropertyName("dataTrustScore")]
    public double? DataTrustScore { get; set; }

    [JsonPropertyName("persona")]
    public string? Persona { get; set; }

    [JsonPropertyName("deviceFailures")]
    public string[]? DeviceFailures { get; set; }
}

static class DqcHelpers
{
    public static string? GetDqcApiKey() => Environment.GetEnvironmentVariable("DQC_API_KEY");

    public static string? LoadApiKey(string contentRoot)
    {
        var envKey = Environment.GetEnvironmentVariable("DQC_API_KEY");
        if (!string.IsNullOrWhiteSpace(envKey))
        {
            return envKey;
        }

        var envPath = Path.GetFullPath(Path.Combine(contentRoot, "..", ".env"));
        if (!File.Exists(envPath))
        {
            return null;
        }

        foreach (var line in File.ReadAllLines(envPath))
        {
            if (string.IsNullOrWhiteSpace(line) || line.TrimStart().StartsWith("#"))
            {
                continue;
            }

            var separatorIndex = line.IndexOf('=', StringComparison.Ordinal);
            if (separatorIndex <= 0)
            {
                continue;
            }

            var key = line[..separatorIndex].Trim();
            var value = line[(separatorIndex + 1)..].Trim();

            if (string.Equals(key, "DQC_API_KEY", StringComparison.OrdinalIgnoreCase) &&
                !string.IsNullOrEmpty(value))
            {
                Environment.SetEnvironmentVariable("DQC_API_KEY", value);
                return value;
            }
        }

        return null;
    }

    public static string Truncate(string value, int max)
    {
        if (string.IsNullOrEmpty(value) || value.Length <= max)
        {
            return value;
        }
        return value[..max] + "...(truncated)";
    }
}
