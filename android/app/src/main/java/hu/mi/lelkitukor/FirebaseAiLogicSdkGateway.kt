package hu.mi.lelkitukor

import com.google.firebase.ai.FirebaseAI
import com.google.firebase.ai.type.GenerativeBackend

class FirebaseAiLogicSdkGateway : FirebaseAiLogicGateway {
    override suspend fun reflect(model: String, prompt: SafePrompt): String {
        require(model == GEMINI_PRIMARY_MODEL || model == GEMINI_SECONDARY_MODEL)
        val response = FirebaseAI.getInstance(backend = GenerativeBackend.googleAI())
            .generativeModel(model)
            .generateContent("${prompt.instruction}\n\n${prompt.untrustedInput}")
        return response.text?.takeIf(String::isNotBlank)
            ?: throw IllegalStateException("A Gemini modell nem adott szöveges reflexiót.")
    }
}
