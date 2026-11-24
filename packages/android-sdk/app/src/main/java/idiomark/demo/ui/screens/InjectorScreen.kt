package idiomark.demo.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Send
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import idiomark.sdk.IdiomarkInjector
import idiomark.sdk.IdiomarkProfileManager
import idiomark.sdk.model.InjectionConfig

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun InjectorScreen(
    profileManager: IdiomarkProfileManager = IdiomarkProfileManager.requireInstance(),
    injector: IdiomarkInjector = IdiomarkInjector.getInstance()
) {
    val profiles by profileManager.getAllProfiles()
        .collectAsState(initial = emptyList())

    var selectedProfileId by remember { mutableStateOf<String?>(null) }
    var inputText by remember { mutableStateOf("") }
    var outputText by remember { mutableStateOf("") }

    var injectEmoji by remember { mutableStateOf(true) }
    var modifyPunctuation by remember { mutableStateOf(true) }
    var intensity by remember { mutableStateOf(0.5f) }

    val selectedProfile = profiles.find { it.id == selectedProfileId }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Personality Injector") }
            )
        }
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .padding(16.dp)
                .verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Profile Selection
            if (profiles.isNotEmpty()) {
                var expanded by remember { mutableStateOf(false) }

                ExposedDropdownMenuBox(
                    expanded = expanded,
                    onExpandedChange = { expanded = !expanded }
                ) {
                    OutlinedTextField(
                        value = selectedProfile?.getEntityName() ?: "Select a Profile",
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("Profile") },
                        trailingIcon = {
                            ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded)
                        },
                        modifier = Modifier
                            .fillMaxWidth()
                            .menuAnchor()
                    )
                    ExposedDropdownMenu(
                        expanded = expanded,
                        onDismissRequest = { expanded = false }
                    ) {
                        profiles.forEach { profile ->
                            DropdownMenuItem(
                                text = {
                                    Column {
                                        Text(profile.getEntityName())
                                        Text(
                                            profile.getEntityType().displayName,
                                            style = MaterialTheme.typography.bodySmall
                                        )
                                    }
                                },
                                onClick = {
                                    selectedProfileId = profile.id
                                    expanded = false
                                }
                            )
                        }
                    }
                }
            } else {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.errorContainer
                    )
                ) {
                    Text(
                        "No profiles available. Please add a profile first.",
                        modifier = Modifier.padding(16.dp)
                    )
                }
            }

            // Input Text
            OutlinedTextField(
                value = inputText,
                onValueChange = { inputText = it },
                label = { Text("Enter text to inject personality…") },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(120.dp),
                maxLines = 5
            )

            // Configuration
            Card(
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text("Configuration", style = MaterialTheme.typography.titleMedium)

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Inject Emoji")
                        Switch(
                            checked = injectEmoji,
                            onCheckedChange = { injectEmoji = it }
                        )
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Modify Punctuation")
                        Switch(
                            checked = modifyPunctuation,
                            onCheckedChange = { modifyPunctuation = it }
                        )
                    }

                    Column {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text("Intensity")
                            Text("${(intensity * 100).toInt()}%")
                        }
                        Slider(
                            value = intensity,
                            onValueChange = { intensity = it },
                            valueRange = 0f..1f
                        )
                    }
                }
            }

            // Inject Button
            Button(
                onClick = {
                    selectedProfile?.let { profile ->
                        val config = InjectionConfig(
                            injectEmoji = injectEmoji,
                            modifyPunctuation = modifyPunctuation,
                            intensity = intensity
                        )
                        outputText = injector.inject(inputText, profile, config)
                    }
                },
                modifier = Modifier.fillMaxWidth(),
                enabled = selectedProfile != null && inputText.isNotBlank()
            ) {
                Icon(Icons.Default.Send, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text("Inject Personality")
            }

            // Output
            if (outputText.isNotBlank()) {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.primaryContainer
                    )
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(
                            "Result",
                            style = MaterialTheme.typography.titleMedium,
                            color = MaterialTheme.colorScheme.onPrimaryContainer
                        )
                        Spacer(Modifier.height(8.dp))
                        Text(
                            outputText,
                            style = MaterialTheme.typography.bodyLarge,
                            color = MaterialTheme.colorScheme.onPrimaryContainer
                        )
                    }
                }
            }
        }
    }
}
