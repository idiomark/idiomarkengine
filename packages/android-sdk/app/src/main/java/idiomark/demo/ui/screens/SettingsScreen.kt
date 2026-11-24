package idiomark.demo.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import idiomark.sdk.IdiomarkCloudConfig

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreen() {
    var cloudBaseUrl by remember { mutableStateOf("https://api.idiomark.example.com") }
    var enableAutoSync by remember { mutableStateOf(false) }
    var syncIntervalHours by remember { mutableStateOf(24) }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Settings") }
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
            // Cloud Settings
            Card(
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text(
                        "Cloud Sync",
                        style = MaterialTheme.typography.titleMedium
                    )

                    OutlinedTextField(
                        value = cloudBaseUrl,
                        onValueChange = { cloudBaseUrl = it },
                        label = { Text("API Base URL") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Enable Auto Sync")
                            Text(
                                "Automatically sync profiles",
                                style = MaterialTheme.typography.bodySmall
                            )
                        }
                        Switch(
                            checked = enableAutoSync,
                            onCheckedChange = { enableAutoSync = it }
                        )
                    }

                    if (enableAutoSync) {
                        Column {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text("Sync Interval")
                                Text("$syncIntervalHours hours")
                            }
                            Slider(
                                value = syncIntervalHours.toFloat(),
                                onValueChange = { syncIntervalHours = it.toInt() },
                                valueRange = 1f..168f,
                                steps = 167
                            )
                        }
                    }
                }
            }

            // Storage Settings
            Card(
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text(
                        "Storage",
                        style = MaterialTheme.typography.titleMedium
                    )

                    Button(
                        onClick = { /* TODO: Export all profiles */ },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("Export All Profiles")
                    }

                    OutlinedButton(
                        onClick = { /* TODO: Import profiles */ },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("Import Profiles")
                    }

                    Button(
                        onClick = { /* TODO: Clear local data */ },
                        modifier = Modifier.fillMaxWidth(),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = MaterialTheme.colorScheme.error
                        )
                    ) {
                        Text("Clear Local Data")
                    }
                }
            }

            // About
            Card(
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        "About",
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text("Idiomark Demo App")
                    Text("Version 1.0.0")
                    Text(
                        "Personality Characterization Protocol SDK for Android",
                        style = MaterialTheme.typography.bodySmall
                    )
                }
            }
        }
    }
}
