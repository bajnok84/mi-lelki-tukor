package hu.mi.lelkitukor

import android.content.Context
import androidx.credentials.CredentialManager
import androidx.credentials.GetCredentialRequest
import androidx.credentials.CustomCredential
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.GoogleAuthProvider
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeout

class CredentialFirebaseAuthGateway(
    private val context: Context,
    private val serverClientId: String,
    private val auth: FirebaseAuth = FirebaseAuth.getInstance(),
) : FirebaseAuthGateway {
    init {
        require(serverClientId.isNotBlank()) { "Google OAuth kliensazonosító runtime konfiguráció szükséges." }
    }

    override suspend fun signIn(): String = withTimeout(AI_TIMEOUT_MILLIS) {
        val option = GetGoogleIdOption.Builder()
            .setFilterByAuthorizedAccounts(false)
            .setServerClientId(serverClientId)
            .build()
        val request = GetCredentialRequest.Builder()
            .addCredentialOption(option)
            .build()
        val credential = CredentialManager.create(context).getCredential(context, request).credential
        require(credential is CustomCredential && credential.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL) {
            "Nem támogatott bejelentkezési hitelesítő adat."
        }
        val idToken = GoogleIdTokenCredential.createFrom(credential.data).idToken
        suspendCancellableCoroutine { continuation ->
            auth.signInWithCredential(GoogleAuthProvider.getCredential(idToken, null))
                .addOnCompleteListener { task ->
                    if (task.isSuccessful) {
                        val uid = task.result?.user?.uid
                        if (uid == null) continuation.resumeWithException(IllegalStateException("Firebase Auth nem adott felhasználói azonosítót."))
                        else continuation.resume(uid)
                    } else {
                        continuation.resumeWithException(task.exception ?: IllegalStateException("Firebase Auth bejelentkezés sikertelen."))
                    }
                }
            continuation.invokeOnCancellation { }
        }
    }
}
