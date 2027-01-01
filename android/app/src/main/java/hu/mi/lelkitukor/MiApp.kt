package hu.mi.lelkitukor

import android.Manifest
import android.content.Intent
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TextField
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import java.io.IOException
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private val rooms = listOf("Villám-Tükör", "Mély Tükör", "Páros Híd", "Erőforrás Tükör", "Konfliktus újrakezdés")
private val quickMoments = listOf("Reggeli Csendelő", "6 mp-es ölelés", "Megértés Iránytű", "Élő Rezonancia")
private val agents = listOf("Összhang", "Párkapcsolat", "Érzelem-fordító", "Mozaikcsalád")
private val transparency = "AI-val készült tartalom · EU AI Act 50. cikk: MI-támogatás egyértelműen jelölve. Ez nem orvosi eszköz, diagnózis vagy terápia."

@Composable
fun MiApp(
    theme: MiTheme,
    onThemeChange: (MiTheme) -> Unit,
    vaultStore: VaultStore,
    vaultLockSignal: Int,
    autoLock: AutoLock,
    onAutoLockChange: (AutoLock) -> Unit,
    mentorEngine: MentorEngine,
    onLocalMode: () -> Unit,
    onSignIn: ((Boolean) -> Unit) -> Unit,
    signInMessage: String = "",
) {
    var selectedTab by remember { mutableStateOf(MiTab.Today) }
    var selectedRoom by remember { mutableStateOf<String?>(null) }
    var showStudio by remember { mutableStateOf(false) }
    var showSignIn by remember { mutableStateOf(true) }
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val wide = maxWidth >= 600.dp
        Scaffold(
            bottomBar = {
                if (!wide && selectedRoom == null && !showStudio && !showSignIn) {
                    FloatingDock(selectedTab) { selectedTab = it }
                }
            },
        ) { padding ->
            Row(Modifier.fillMaxSize().padding(padding)) {
                if (wide && selectedRoom == null && !showStudio && !showSignIn) {
                    NavigationRail {
                        MiTab.entries.forEach { tab ->
                            NavigationRailItem(
                                selected = selectedTab == tab,
                                onClick = { selectedTab = tab },
                                icon = { Text(tab.title.take(1)) },
                                label = { Text(tab.title) },
                            )
                        }
                    }
                }
                Box(Modifier.weight(1f).fillMaxSize()) {
                    AlpineBackdrop(theme)
                    when {
                        showSignIn -> SignInScreen(
                            onLocalMode = { showSignIn = false; onLocalMode() },
                            onSignIn = { onSignIn { success -> if (success) showSignIn = false } },
                            status = signInMessage,
                        )
                        showStudio -> ThemeStudio(theme, onThemeChange, onClose = { showStudio = false })
                        selectedRoom == "Páros Híd" -> BridgeRoomScreen(onBack = { selectedRoom = null })
                        selectedRoom == "PIN-széf" -> VaultScreen(
                            vaultStore,
                            vaultLockSignal,
                            autoLock,
                            onAutoLockChange,
                            onBack = {
                                vaultStore.lock()
                                selectedRoom = null
                            },
                        )
                        selectedRoom != null -> RoomScreen(selectedRoom!!, onBack = { selectedRoom = null })
                        else -> when (selectedTab) {
                            MiTab.Today -> TodayScreen(theme, onStudio = { showStudio = true }, onRoom = { selectedRoom = it })
                            MiTab.Journal -> JournalScreen()
                            MiTab.Together -> TogetherScreen()
                            MiTab.Mentor -> MentorScreen(mentorEngine)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun AlpineBackdrop(theme: MiTheme) {
    val background = Color(theme.background)
    Canvas(Modifier.fillMaxSize().background(background)) {
        val w = size.width
        val h = size.height
        drawRect(Brush.verticalGradient(listOf(background, Color(theme.calm).copy(alpha = 0.45f)), h))
        drawCircle(Color(0xFFFFE6B2).copy(alpha = 0.8f), radius = w * 0.055f, center = Offset(w * 0.76f, h * 0.16f))
        val ridge = PathBuilder(w, h)
        drawPath(ridge.back, Color(0xFF718C86).copy(alpha = 0.78f))
        drawPath(ridge.front, Color(0xFF344D4B).copy(alpha = 0.92f))
        drawLine(Color.White.copy(alpha = 0.35f), Offset(w * 0.1f, h * 0.79f), Offset(w * 0.9f, h * 0.79f), strokeWidth = 1.dp.toPx())
    }
}

private data class Ridge(val back: androidx.compose.ui.graphics.Path, val front: androidx.compose.ui.graphics.Path)

private fun PathBuilder(width: Float, height: Float): Ridge {
    val back = androidx.compose.ui.graphics.Path().apply {
        moveTo(0f, height * .64f); lineTo(width * .22f, height * .36f); lineTo(width * .40f, height * .60f)
        lineTo(width * .62f, height * .31f); lineTo(width, height * .66f); lineTo(width, height); lineTo(0f, height); close()
    }
    val front = androidx.compose.ui.graphics.Path().apply {
        moveTo(0f, height * .76f); lineTo(width * .25f, height * .53f); lineTo(width * .48f, height * .74f)
        lineTo(width * .78f, height * .48f); lineTo(width, height * .68f); lineTo(width, height); lineTo(0f, height); close()
    }
    return Ridge(back, front)
}

@Composable
private fun SignInScreen(onLocalMode: () -> Unit, onSignIn: () -> Unit, status: String) {
    Column(
        Modifier.fillMaxSize().padding(28.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text("MI", style = MaterialTheme.typography.displayLarge, fontWeight = FontWeight.Bold)
        Text("Egy csendes hely, ahol meghalljátok egymást.", style = MaterialTheme.typography.titleMedium)
        Spacer(Modifier.height(24.dp))
        Button(onClick = onSignIn, Modifier.fillMaxWidth()) { Text("Folytatás Google-fiókkal") }
        OutlinedButton(onClick = onLocalMode, Modifier.fillMaxWidth()) { Text("Helyi mód · fiók nélkül") }
        Text("A helyi mód azonnal, hálózat és fiók nélkül használható.", style = MaterialTheme.typography.bodySmall)
        if (status.isNotBlank()) Text(status, style = MaterialTheme.typography.bodyMedium)
    }
}

@Composable
private fun FloatingDock(selected: MiTab, onSelect: (MiTab) -> Unit) {
    NavigationBar(
        modifier = Modifier.navigationBarsPadding().padding(horizontal = 16.dp, vertical = 6.dp),
        containerColor = MaterialTheme.colorScheme.surface.copy(alpha = .94f),
    ) {
        MiTab.entries.forEach { tab ->
            NavigationBarItem(selected == tab, onClick = { onSelect(tab) }, icon = { Text(tab.title.take(1)) }, label = { Text(tab.title) })
        }
    }
}

@Composable
private fun TodayScreen(theme: MiTheme, onStudio: () -> Unit, onRoom: (String) -> Unit) {
    LazyColumn(Modifier.fillMaxSize().padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item { Spacer(Modifier.height(12.dp)); Text("Ma", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.Bold) }
        item { HelperCard() }
        item {
            Card(colors = CardDefaults.cardColors(containerColor = Color(theme.surface).copy(alpha = .91f))) {
                Column(Modifier.fillMaxWidth().padding(18.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Közös harmónia", style = MaterialTheme.typography.titleLarge)
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text("72%", style = MaterialTheme.typography.headlineMedium)
                        Spacer(Modifier.width(12.dp))
                        LinearProgressIndicator(progress = { .72f }, Modifier.weight(1f))
                    }
                    Text("Partner A  ·  Partner B")
                    Text("Élő napszak: ${dayPhase(java.time.LocalTime.now().hour).title}")
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        TextButton(onClick = onStudio) { Text("Háttér / AI-stúdió") }
                        TextButton(onClick = {}) { Text("Páros szinkron") }
                    }
                }
            }
        }
        item { SectionTitle("Gyors pillanatok") }
        items(quickMoments.chunked(2)) { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                row.forEach { label -> ActionCard(label, Modifier.weight(1f)) }
            }
        }
        item { SectionTitle("Tükör-szobák") }
        items(rooms) { room -> ActionCard(room, Modifier.fillMaxWidth()) { onRoom(room) } }
        item { ActionCard("Perzisztens PIN-széf", Modifier.fillMaxWidth()) { onRoom("PIN-széf") } }
        item { SectionTitle("Napi közös kérdés") }
        item { DailyQuestionCard() }
        item { SectionTitle("Mai mikro-lecke") }
        item { ActionCard("Hallgasd meg a másikat anélkül, hogy közben választ fogalmaznál.") }
        item { Spacer(Modifier.height(24.dp)) }
    }
}

@Composable
private fun HelperCard() {
    var helper by remember { mutableStateOf<String?>(null) }
    var seconds by remember { mutableIntStateOf(30) }
    androidx.compose.runtime.LaunchedEffect(helper) {
        if (helper != null) {
            seconds = 30
            while (seconds > 0) {
                delay(1_000)
                seconds -= 1
            }
            helper = null
        }
    }
    Card {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Kettős 30 mp-es segítő", style = MaterialTheme.typography.titleLarge)
            if (helper == null) {
                TextButton(onClick = { helper = "Lassíts le" }) { Text("Lassíts le · 4–4–6") }
                TextButton(onClick = { helper = "Mondd ki most, nyugodtan" }) { Text("Mondd ki most, nyugodtan") }
            } else {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    Canvas(Modifier.width(88.dp).height(88.dp)) {
                        val sweep = 360f * seconds / 30f
                        drawArc(Color(0xFFB85D3B), -90f, sweep, false, style = androidx.compose.ui.graphics.drawscope.Stroke(6.dp.toPx()))
                        drawArc(Color(0xFF66836E), 90f, -sweep, false, style = androidx.compose.ui.graphics.drawscope.Stroke(6.dp.toPx()))
                    }
                    Column {
                        Text("$helper · $seconds mp")
                        Text("Két egymásra figyelő, 30 mp-es kör")
                    }
                }
                if (helper == "Mondd ki most, nyugodtan") {
                    listOf("Amikor ez történik, azt érzem…", "Fontos lenne nekem…", "Meg tudnánk próbálni…").forEach { Text(it) }
                }
                TextButton(onClick = { helper = null }) { Text("Befejezés") }
            }
        }
    }
}

@Composable
private fun DailyQuestionCard() {
    var calm by remember { mutableFloatStateOf(.5f) }
    var note by remember { mutableStateOf("") }
    var ownTab by remember { mutableStateOf(true) }
    Card {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                TextButton(onClick = { ownTab = true }) { Text("Saját") }
                TextButton(onClick = { ownTab = false }) { Text("Párom") }
            }
            Text(if (ownTab) "Mi az, amire ma szeretnél több figyelmet adni?" else "Miben támogathatlak ma?")
            Slider(value = calm, onValueChange = { calm = it })
            Text("Nyugalom: ${(calm * 100).toInt()}%")
            TextField(note, { note = it.take(500) }, Modifier.fillMaxWidth(), label = { Text("Megjegyzés") })
            TextButton(onClick = {}) { Text("Előzmények") }
        }
    }
}

@Composable
private fun JournalScreen() {
    val context = LocalContext.current
    var points by remember { mutableStateOf(emptyList<Int>()) }
    var value by remember { mutableFloatStateOf(50f) }
    var trigger by remember { mutableStateOf("Mind") }
    var note by remember { mutableStateOf("") }
    var exportMessage by remember { mutableStateOf("") }
    val markdown = journalMarkdown(trigger, note, points)
    val exportLauncher = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("text/markdown")) { uri ->
        if (uri != null) {
            val stream = context.contentResolver.openOutputStream(uri)
                ?: throw IOException("A kiválasztott naplófájl nem nyitható meg.")
            stream.use { it.write(markdown.toByteArray(Charsets.UTF_8)) }
            exportMessage = "A Markdown-napló mentése elkészült."
        }
    }
    LazyColumn(Modifier.fillMaxSize().padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item { Text("Napló · Minta-radar", style = MaterialTheme.typography.headlineMedium) }
        item { ActionCard("90 mp-es idegrendszeri hullám-lecsendesítő · Indítás") }
        item {
            Card {
                Column(Modifier.padding(16.dp)) {
                    Text("Érzelmi hőmérő", style = MaterialTheme.typography.titleLarge)
                    if (points.isEmpty()) {
                        Text("Még nincs rögzített pont.")
                    } else {
                        Canvas(Modifier.fillMaxWidth().height(130.dp)) {
                            val coords = temperatureGraph(points, size.width.toInt(), size.height.toInt())
                            coords.zipWithNext().forEach { (from, to) ->
                                drawLine(Color(0xFFB85D3B), Offset(from.first, from.second), Offset(to.first, to.second), strokeWidth = 4.dp.toPx())
                            }
                            coords.forEach { drawCircle(Color(0xFFB85D3B), 5.dp.toPx(), Offset(it.first, it.second)) }
                        }
                        if (points.size == 1) Text("Egy rögzített pont · a vonal két ponttól jelenik meg.")
                    }
                    Slider(value, { value = it })
                    Text("Most: ${value.toInt()} / 100 · ${points.size} bejegyzés")
                    TextButton(onClick = { points = points + value.toInt() }) { Text("Pont rögzítése") }
                }
            }
        }
        item { Text("Minta-térkép", style = MaterialTheme.typography.titleLarge) }
        items(listOf("Felszín", "Rejtett igény", "Régi minta", "Első lépés")) { ActionCard(it) }
        item { ActionCard("Érzelmi Jéghegy · nézd meg a felszín alatti szükségletet") }
        item { Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("Mind", "Kapcsolat", "Család").forEach { TextButton(onClick = { trigger = it }) { Text(if (trigger == it) "• $it" else it) } }
        } }
        item { TextField(note, { note = it.take(1_200) }, Modifier.fillMaxWidth(), label = { Text("Naplóbejegyzés") }) }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = { exportLauncher.launch("mi-naplo.md") }) { Text(".md mentése") }
                OutlinedButton(onClick = {
                    val intent = Intent(Intent.ACTION_SEND).apply {
                        type = "text/markdown"
                        putExtra(Intent.EXTRA_SUBJECT, "MI-napló.md")
                        putExtra(Intent.EXTRA_TEXT, markdown)
                    }
                    context.startActivity(Intent.createChooser(intent, "Napló megosztása"))
                }) { Text("Megosztás") }
            }
            if (exportMessage.isNotBlank()) Text(exportMessage)
        }
    }
}

@Composable
private fun TogetherScreen() {
    var code by remember { mutableStateOf("") }
    Column(
        Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text("Páros", style = MaterialTheme.typography.headlineMedium)
        Text("Kapcsolódás helyi, meghívókódos szinkronnal.")
        TextField(code, { code = it.filter(Char::isLetterOrDigit).take(6) }, label = { Text("6 karakteres meghívókód") })
        Text(if (code.isEmpty() || inviteCodeIsValid(code)) "Kód készültsége: ${code.length}/6" else "A kód pontosan 6 karakter legyen.")
        Button(onClick = {}, enabled = inviteCodeIsValid(code)) { Text("Összekapcsolás") }
        SectionTitle("Közös célok és ritmusok")
        ActionCard("Heti 15 perc egymásra figyelés")
        ActionCard("Mozaikcsalád · tiszta, közös határok")
        ActionCard("Közös kártyák")
    }
}

@Composable
private fun MentorScreen(mentorEngine: MentorEngine) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var input by remember { mutableStateOf("") }
    var output by remember { mutableStateOf("Válassz egy segítőt vagy írd le, mi foglalkoztat.") }
    var voiceStatus by remember { mutableStateOf("A billentyűzet mindig használható.") }
    val recognizer = remember { mutableStateOf<SpeechRecognizer?>(null) }
    val startRecognition = {
        if (!SpeechRecognizer.isRecognitionAvailable(context)) {
            voiceStatus = "A hangfelismerés nem érhető el; használd a billentyűzetet."
        } else {
            recognizer.value?.destroy()
            val speech = SpeechRecognizer.createSpeechRecognizer(context)
            recognizer.value = speech
            speech.setRecognitionListener(object : RecognitionListener {
                override fun onReadyForSpeech(params: Bundle?) {
                    voiceStatus = "Hallgatlak…"
                }
                override fun onBeginningOfSpeech() = Unit
                override fun onRmsChanged(rmsdB: Float) = Unit
                override fun onBufferReceived(buffer: ByteArray?) = Unit
                override fun onEndOfSpeech() = Unit
                override fun onError(error: Int) {
                    voiceStatus = "A diktálás nem sikerült; folytasd gépeléssel."
                    recognizer.value?.destroy()
                    recognizer.value = null
                }
                override fun onResults(results: Bundle?) {
                    val text = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
                    if (!text.isNullOrBlank()) input = (input + " " + text).trim().take(MAX_USER_INPUT)
                    voiceStatus = "Diktálás kész. Szükség esetén javítsd a szöveget."
                    recognizer.value?.destroy()
                    recognizer.value = null
                }
                override fun onPartialResults(partialResults: Bundle?) = Unit
                override fun onEvent(eventType: Int, params: Bundle?) = Unit
            })
            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, "hu-HU")
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "hu-HU")
            }
            speech.startListening(intent)
        }
    }
    val permissionLauncher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        if (granted) startRecognition() else voiceStatus = "A mikrofonengedély megtagadva; gépelj a mezőbe."
    }
    DisposableEffect(Unit) {
        onDispose {
            recognizer.value?.cancel()
            recognizer.value?.destroy()
            recognizer.value = null
        }
    }
    Column(Modifier.fillMaxSize().padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("Mentor", style = MaterialTheme.typography.headlineMedium)
        TransparencyNotice()
        agents.forEach { agent -> ActionCard(agent, Modifier.fillMaxWidth()) { output = OfflineMentor().reflect(input) } }
        TextField(input, { input = it.take(MAX_USER_INPUT) }, Modifier.fillMaxWidth(), label = { Text("Amit most megosztanál") })
        OutlinedButton(onClick = { permissionLauncher.launch(Manifest.permission.RECORD_AUDIO) }) {
            Text("Magyar diktálás · hu-HU")
        }
        Text(voiceStatus, style = MaterialTheme.typography.bodySmall)
        Button(onClick = {
            scope.launch { output = mentorEngine.reflect(input) }
        }) { Text("Kétmodelles reflexió · helyi tartalék") }
        Text(output)
    }
}

@Composable
private fun RoomScreen(room: String, onBack: () -> Unit) {
    var input by remember { mutableStateOf("") }
    var before by remember { mutableIntStateOf(5) }
    var after by remember { mutableIntStateOf(5) }
    var step by remember(room) { mutableIntStateOf(0) }
    var reflection by remember { mutableStateOf("") }
    val prompts = roomPrompts(room)
    Column(Modifier.fillMaxSize().padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        TextButton(onClick = onBack) { Text("← Vissza") }
        Text(room, style = MaterialTheme.typography.headlineMedium)
        TransparencyNotice()
        Text("${step + 1} / ${prompts.size} lépés · ${when (room) {
            "Villám-Tükör" -> "2 perc"
            "Mély Tükör" -> "5 perc"
            else -> "saját tempó"
        }}")
        Text("Hőmérő előtte: $before / 10")
        Slider(before.toFloat(), { before = it.toInt() }, valueRange = 1f..10f, steps = 8)
        Text(prompts[step])
        TextField(input, { input = it.take(MAX_USER_INPUT) }, Modifier.fillMaxWidth(), label = { Text("A saját tempódban") })
        Button(onClick = {
            val raw = input.toCharArray()
            input = ""
            try {
                reflection = synthesizeBridge(raw, CharArray(0)) { words, _ -> OfflineMentor().reflect(String(words)) }
            } finally {
                raw.fill('\u0000')
            }
            if (step < prompts.lastIndex) step += 1
        }) { Text(if (step == prompts.lastIndex) "Reflexió és lezárás" else "Mentés helyett tovább") }
        if (reflection.isNotBlank()) Text(reflection)
        Text("Hőmérő utána: $after / 10")
        Slider(after.toFloat(), { after = it.toInt() }, valueRange = 1f..10f, steps = 8)
        Text("A válaszok csak ebben a szobában, a memóriában élnek; kilépéskor törlődnek.")
    }
}

@Composable
private fun BridgeRoomScreen(onBack: () -> Unit) {
    var answerA by remember { mutableStateOf("") }
    var answerB by remember { mutableStateOf("") }
    var partnerBWriting by remember { mutableStateOf(false) }
    var complete by remember { mutableStateOf(false) }
    Column(Modifier.fillMaxSize().padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        TextButton(onClick = onBack) { Text("← Vissza") }
        Text("Páros Híd", style = MaterialTheme.typography.headlineMedium)
        TransparencyNotice()
        Text("Privát takarófátyol · csak az aktuális válaszadó mezője látható. A nyers válaszok azonnal törlődnek.")
        if (!partnerBWriting && !complete) {
            TextField(answerA, { answerA = it.take(MAX_USER_INPUT) }, Modifier.fillMaxWidth(), label = { Text("Partner A · privát válasz") })
            Button(onClick = { partnerBWriting = true }, enabled = answerA.isNotBlank()) {
                Text("Takarás · Partner B következik")
            }
        } else if (!complete) {
            Text("Partner A válasza el van takarva.")
            TextField(answerB, { answerB = it.take(MAX_USER_INPUT) }, Modifier.fillMaxWidth(), label = { Text("Partner B · privát válasz") })
        }
        Button(onClick = {
            val rawA = answerA.toCharArray()
            val rawB = answerB.toCharArray()
            answerA = ""
            answerB = ""
            try {
                synthesizeBridge(rawA, rawB) { _, _ -> "A közös szintézis elkészült; a nyers válaszok törölve." }
                complete = true
            } finally {
                rawA.fill('\u0000')
                rawB.fill('\u0000')
            }
        }, enabled = partnerBWriting && answerA.isNotBlank() && answerB.isNotBlank() && !complete) {
            Text("Közös, helyi összegzés")
        }
        if (complete) {
            repeat(3) { index -> ActionCard(bridgeNextSteps[index]) }
        }
    }
}

@Composable
private fun VaultScreen(
    store: VaultStore,
    lockSignal: Int,
    autoLock: AutoLock,
    onAutoLockChange: (AutoLock) -> Unit,
    onBack: () -> Unit,
) {
    val scope = rememberCoroutineScope()
    var configured by remember { mutableStateOf(false) }
    var unlocked by remember { mutableStateOf(false) }
    var pin by remember { mutableStateOf("") }
    var confirmation by remember { mutableStateOf("") }
    var newPin by remember { mutableStateOf("") }
    var contents by remember { mutableStateOf("") }
    var status by remember { mutableStateOf("") }
    var resetConfirmation by remember { mutableIntStateOf(0) }

    androidx.compose.runtime.LaunchedEffect(store) { configured = store.isConfigured() }
    androidx.compose.runtime.LaunchedEffect(lockSignal) {
        if (lockSignal > 0) {
            store.lock()
            unlocked = false
            pin = ""
            confirmation = ""
            newPin = ""
            contents = ""
            status = "A PIN-széf automatikusan zárolva."
        }
    }

    Column(
        Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        TextButton(onClick = onBack) { Text("← Vissza") }
        Text("PIN-széf", style = MaterialTheme.typography.headlineMedium)
        Text("Négyjegyű PIN · PBKDF2-HMAC-SHA256 · 120 000 iteráció · AES-256-GCM · helyi DataStore")
        if (!unlocked) {
            PinTextField(pin, { pin = it; status = "" }, "Négyjegyű PIN")
            if (!configured) {
                PinTextField(confirmation, { confirmation = it }, "PIN megerősítése")
                Button(onClick = {
                    val first = pin.toCharArray()
                    val second = confirmation.toCharArray()
                    scope.launch {
                        try {
                            store.create(first, second)
                            contents = store.unlock(first).orEmpty()
                            configured = true
                            unlocked = true
                            status = "A titkosított PIN-széf létrejött."
                        } catch (error: IllegalArgumentException) {
                            status = error.message ?: "A PIN-széf beállítása nem sikerült."
                        } catch (error: IOException) {
                            status = "A helyi tárhely nem érhető el: ${error.message ?: "ismeretlen hiba"}"
                        } finally {
                            first.fill('\u0000')
                            second.fill('\u0000')
                            pin = ""
                            confirmation = ""
                        }
                    }
                }, enabled = pin.length == PIN_LENGTH && confirmation.length == PIN_LENGTH) {
                    Text("Széf létrehozása")
                }
            } else {
                Button(onClick = {
                    val candidate = pin.toCharArray()
                    scope.launch {
                        try {
                            val opened = store.unlock(candidate)
                            if (opened == null) status = "Hibás PIN vagy sérült széf-adat."
                            else {
                                contents = opened
                                unlocked = true
                                status = "A széf feloldva."
                            }
                        } catch (error: IOException) {
                            status = "A helyi tárhely nem érhető el: ${error.message ?: "ismeretlen hiba"}"
                        } finally {
                            candidate.fill('\u0000')
                            pin = ""
                        }
                    }
                }, enabled = pin.length == PIN_LENGTH) { Text("Feloldás") }
            }
        } else {
            TextField(
                contents,
                { contents = it.take(4_000) },
                Modifier.fillMaxWidth(),
                label = { Text("Titkosított, helyi széfjegyzet") },
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = {
                    scope.launch {
                        try {
                            store.save(contents)
                            status = "A jegyzet titkosítva elmentve."
                        } catch (error: IOException) {
                            status = "A helyi mentés nem sikerült: ${error.message ?: "ismeretlen hiba"}"
                        } catch (error: IllegalStateException) {
                            unlocked = false
                            contents = ""
                            status = error.message ?: "A PIN-széf zárolva van."
                        }
                    }
                }) { Text("Titkosított mentés") }
                OutlinedButton(onClick = {
                    store.lock()
                    unlocked = false
                    contents = ""
                    status = "A széf zárolva."
                }) { Text("Azonnali zárolás") }
            }
            PinTextField(pin, { pin = it }, "Jelenlegi PIN a visszaállításhoz")
            PinTextField(newPin, { newPin = it }, "Új PIN")
            PinTextField(confirmation, { confirmation = it }, "Új PIN megerősítése")
            OutlinedButton(
                onClick = { resetConfirmation = 1 },
                enabled = pin.length == PIN_LENGTH && newPin.length == PIN_LENGTH && confirmation.length == PIN_LENGTH,
            ) { Text("PIN visszaállítása…") }
        }
        Text("Háttér-zárolás", style = MaterialTheme.typography.titleMedium)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            AutoLock.entries.forEach { option ->
                TextButton(onClick = { onAutoLockChange(option) }) {
                    Text("${if (autoLock == option) "✓ " else ""}${when (option) {
                        AutoLock.Immediate -> "Azonnal"
                        AutoLock.TwoMinutes -> "2 perc"
                        AutoLock.FiveMinutes -> "5 perc"
                    }}")
                }
            }
        }
        if (status.isNotBlank()) Text(status)
    }

    if (resetConfirmation == 1) {
        AlertDialog(
            onDismissRequest = { resetConfirmation = 0 },
            title = { Text("PIN-visszaállítás – 1. megerősítés") },
            text = { Text("A régi PIN-nel történő feloldás után a jegyzetek az új PIN-nel lesznek újratitkosítva.") },
            confirmButton = { TextButton(onClick = { resetConfirmation = 2 }) { Text("Tovább") } },
            dismissButton = { TextButton(onClick = { resetConfirmation = 0 }) { Text("Mégse") } },
        )
    } else if (resetConfirmation == 2) {
        AlertDialog(
            onDismissRequest = { resetConfirmation = 0 },
            title = { Text("PIN-visszaállítás – végső megerősítés") },
            text = { Text("Biztosan lecseréled a PIN-t? A mentett jegyzetek megmaradnak.") },
            confirmButton = {
                TextButton(onClick = {
                    val current = pin.toCharArray()
                    val replacement = newPin.toCharArray()
                    val repeated = confirmation.toCharArray()
                    scope.launch {
                        try {
                            store.reset(current, replacement, repeated)
                            unlocked = false
                            contents = ""
                            status = "A PIN frissült. Az új PIN-nel oldd fel a széfet."
                        } catch (error: IllegalArgumentException) {
                            status = error.message ?: "A PIN-visszaállítás nem sikerült."
                        } catch (error: IOException) {
                            status = "A helyi mentés nem sikerült: ${error.message ?: "ismeretlen hiba"}"
                        } finally {
                            current.fill('\u0000')
                            replacement.fill('\u0000')
                            repeated.fill('\u0000')
                            pin = ""
                            newPin = ""
                            confirmation = ""
                            resetConfirmation = 0
                        }
                    }
                }) { Text("Végleg megerősítem") }
            },
            dismissButton = { TextButton(onClick = { resetConfirmation = 0 }) { Text("Mégse") } },
        )
    }
}

@Composable
private fun PinTextField(value: String, onValueChange: (String) -> Unit, label: String) {
    TextField(
        value = value,
        onValueChange = { candidate -> onValueChange(candidate.filter(Char::isDigit).take(PIN_LENGTH)) },
        modifier = Modifier.fillMaxWidth(),
        label = { Text(label) },
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword),
        singleLine = true,
    )
}

@Composable
private fun ThemeStudio(theme: MiTheme, onThemeChange: (MiTheme) -> Unit, onClose: () -> Unit) {
    Column(Modifier.fillMaxSize().padding(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        TextButton(onClick = onClose) { Text("← Vissza") }
        Text("Háttérstúdió", style = MaterialTheme.typography.headlineMedium)
        Text("Aktuális napszak: ${dayPhase(java.time.LocalTime.now().hour).title}")
        MiTheme.entries.forEach { option ->
            ActionCard("${if (theme == option) "✓ " else ""}${option.label}", Modifier.fillMaxWidth()) { onThemeChange(option) }
        }
        Text("Háttérképek helyben választhatók; AI-háttérkép nincs alapértelmezésben bekapcsolva.")
    }
}

@Composable
private fun TransparencyNotice() {
    Surface(color = MaterialTheme.colorScheme.secondaryContainer, shape = RoundedCornerShape(12.dp)) {
        Text(transparency, Modifier.fillMaxWidth().padding(12.dp), style = MaterialTheme.typography.bodySmall)
    }
}

@Composable
private fun SectionTitle(title: String) {
    Text(title, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.SemiBold)
}

@Composable
private fun ActionCard(label: String, modifier: Modifier = Modifier, onClick: () -> Unit = {}) {
    Card(modifier.clickable(onClick = onClick), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface.copy(alpha = .93f))) {
        Text(label, Modifier.fillMaxWidth().padding(16.dp), style = MaterialTheme.typography.titleMedium)
    }
}
