
using NEETPathAI.Services;

var builder = WebApplication.CreateBuilder(args);

// Register Gemini service
builder.Services.AddHttpClient<GeminiService>();

var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

// AI chat endpoint with conversation history
app.MapPost("/api/chat", async (
    ChatRequest request,
    GeminiService gemini) =>
{
    if (request.History == null || request.History.Count == 0)
    {
        return Results.BadRequest(new
        {
            error = "Please enter a question."
        });
    }

    if (request.History.Count > 20)
    {
        return Results.BadRequest(new
        {
            error = "Conversation is too long. Please clear the chat and try again."
        });
    }

    foreach (var message in request.History)
    {
        if (string.IsNullOrWhiteSpace(message.Text) ||
            message.Text.Length > 4000 ||
            (message.Role != "user" && message.Role != "model"))
        {
            return Results.BadRequest(new
            {
                error = "Invalid chat history."
            });
        }
    }

    if (request.History[^1].Role != "user")
    {
        return Results.BadRequest(new
        {
            error = "The latest message must be a user question."
        });
    }

    try
    {
        var answer = await gemini.AskAsync(request.History);

        return Results.Ok(new { answer });
    }
    catch (Exception ex)
    {
        app.Logger.LogError(ex, "Gemini API request failed.");

        return Results.Problem(
            title: "AI Assistant Error",
            detail: app.Environment.IsDevelopment()
                ? ex.Message
                : "The AI assistant is temporarily unavailable.",
            statusCode: 500
        );
    }
});

app.Run();

// Request models
public record ChatRequest(List<ChatMessage>? History);

public record ChatMessage(string? Role, string? Text);
