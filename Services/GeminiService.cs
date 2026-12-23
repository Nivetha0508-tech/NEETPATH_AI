
using System.Net.Http.Json;
using System.Text.Json;

namespace NEETPathAI.Services;

public class GeminiService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;

    public GeminiService(
        HttpClient httpClient,
        IConfiguration configuration)
    {
        _httpClient = httpClient;
        _configuration = configuration;
    }

    public async Task<string> AskAsync(
        IReadOnlyList<ChatMessage> history)
    {
        var apiKey = _configuration["Gemini:ApiKey"];

        if (string.IsNullOrWhiteSpace(apiKey))
        {
            throw new InvalidOperationException(
                "Gemini API key is not configured.");
        }

        string[] models =
        {
            "gemini-3.8-flash",
            "gemini-3.5-flash-lite"
        };

        var contents = history.Select(message => new
        {
            role = message.Role,
            parts = new[]
            {
                new { text = message.Text }
            }
        }).ToArray();

        foreach (var model in models)
        {
            for (int attempt = 0; attempt < 2; attempt++)
            {
                var url =
                    $"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent";

                var requestBody = new
                {
                    systemInstruction = new
                    {
                        parts = new[]
                        {
                            new
                            {
                                text = """
                                You are NEETPath AI, a friendly
                                study assistant for NEET aspirants.

                                Help students understand Physics,
                                Chemistry and Biology.

                                Explain concepts in simple language.
                                Give examples where helpful.
                                Use step-by-step explanations.
                                Be encouraging and educational.
                                """
                            }
                        }
                    },
                    contents = contents
                };

                using var request = new HttpRequestMessage(
                    HttpMethod.Post, url);

                request.Headers.Add("x-goog-api-key", apiKey);

                request.Content = JsonContent.Create(requestBody);

                using var response =
                    await _httpClient.SendAsync(request);

                var responseBody =
                    await response.Content.ReadAsStringAsync();

                if (response.IsSuccessStatusCode)
                {
                    using var document =
                        JsonDocument.Parse(responseBody);

                    if (document.RootElement.TryGetProperty(
                        "candidates", out var candidates) &&
                        candidates.GetArrayLength() > 0)
                    {
                        var answer = candidates[0]
                            .GetProperty("content")
                            .GetProperty("parts")[0]
                            .GetProperty("text")
                            .GetString();

                        if (!string.IsNullOrWhiteSpace(answer))
                        {
                            return answer;
                        }
                    }

                    throw new Exception(
                        "Gemini returned no answer. Please try another question.");
                }

                int statusCode = (int)response.StatusCode;

                // Retry temporary server overload once.
                if ((statusCode == 503 ||
                     statusCode == 502 ||
                     statusCode == 504) &&
                    attempt == 0)
                {
                    await Task.Delay(2000);
                    continue;
                }

                // Try the next model when this model is overloaded.
                if (statusCode == 503 ||
                    statusCode == 502 ||
                    statusCode == 504)
                {
                    break;
                }

                throw new Exception(
                    $"Gemini model {model} returned HTTP {statusCode}: {responseBody}");
            }
        }

        throw new Exception(
            "Both Gemini models are temporarily unavailable. Please try again in a few minutes.");
    }
}
