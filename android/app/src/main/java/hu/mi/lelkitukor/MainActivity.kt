package hu.mi.lelkitukor

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.setValue
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    private var theme by mutableStateOf(MiTheme.Live)
    private var signInMessage by mutableStateOf("")
    private var vaultLockSignal by mutableIntStateOf(0)
    private var autoLock by mutableStateOf(AutoLock.Immediate)
    private var backgroundAt = 0L
    private val vaultStore by lazy { VaultStore(applicationContext) }
    private val mentorEngine by lazy { MentorEngine(FirebaseAiLogicSdkGateway()) }

    override fun onStart() {
        super.onStart()
        if (backgroundAt > 0 && shouldLock(backgroundAt, System.currentTimeMillis(), autoLock)) {
            vaultLockSignal += 1
            vaultStore.lock()
        }
        backgroundAt = 0
    }

    override fun onStop() {
        backgroundAt = System.currentTimeMillis()
        super.onStop()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        lifecycleScope.launch { autoLock = vaultStore.loadAutoLock() }
        setContent {
            val dark = theme == MiTheme.Candle || theme == MiTheme.Starry
            MaterialTheme(colorScheme = if (dark) darkColorScheme() else lightColorScheme()) {
                MiApp(
                    theme = theme,
                    onThemeChange = { theme = it },
                    vaultStore = vaultStore,
                    vaultLockSignal = vaultLockSignal,
                    autoLock = autoLock,
                    onAutoLockChange = {
                        autoLock = it
                        lifecycleScope.launch { vaultStore.saveAutoLock(it) }
                    },
                    mentorEngine = mentorEngine,
                    onLocalMode = { },
                    onSignIn = { complete ->
                        val clientId = BuildConfig.MI_GOOGLE_SERVER_CLIENT_ID
                        if (clientId.isBlank()) {
                            signInMessage = "A Google-bejelentkezés nincs beállítva; használd a fiók nélküli helyi módot."
                        } else {
                            lifecycleScope.launch {
                                signInMessage = try {
                                    CredentialFirebaseAuthGateway(this@MainActivity, clientId).signIn()
                                    complete(true)
                                    "Sikeres bejelentkezés."
                                } catch (error: CancellationException) {
                                    throw error
                                } catch (error: Exception) {
                                    complete(false)
                                    "A bejelentkezés nem sikerült: ${error.message ?: "ismeretlen hiba"}"
                                }
                            }
                        }
                    },
                    signInMessage = signInMessage,
                )
            }
        }
    }
}
