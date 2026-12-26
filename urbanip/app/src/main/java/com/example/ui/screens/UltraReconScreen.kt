package com.example.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.List
import androidx.compose.material.icons.filled.Radar
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.data.ReconScanLog
import com.example.ui.ReconViewModel
import com.example.ui.UiState
import com.example.ui.components.LiveTerminalLog
import com.example.ui.theme.CyberNavy
import com.example.ui.theme.NeonBlue
import com.example.ui.theme.NeonCyan
import com.example.ui.theme.NeonGreen
import com.example.ui.theme.NeonOrange
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary

@Composable
fun UltraReconScreen(
    viewModel: ReconViewModel,
    modifier: Modifier = Modifier
) {
    var targetsInput by remember {
        mutableStateOf("hbpd.org, huntingtonbeachca.gov, volunteer.huntingtonbeachca.gov")
    }
    var scanPorts by remember { mutableStateOf(true) }
    var showSpecs by remember { mutableStateOf(false) }

    val reconState by viewModel.reconScanState.collectAsStateWithLifecycle()
    val liveLogs by viewModel.liveLogs.collectAsStateWithLifecycle()
    val savedLogs by viewModel.reconLogsFlow.collectAsStateWithLifecycle()

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Text(
                text = "🔍 Ultra Recon + 100+ Port Scanner",
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                color = TextPrimary
            )
            Text(
                text = "Verify port reachability, discover server headers, and test potential administrative paths over local connections.",
                fontSize = 13.sp,
                color = TextSecondary
            )
        }

        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    OutlinedTextField(
                        value = targetsInput,
                        onValueChange = { targetsInput = it },
                        label = { Text("Target domains (comma-separated)") },
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("targets_input_field"),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = NeonCyan,
                            unfocusedBorderColor = TextSecondary,
                            focusedLabelColor = NeonCyan
                        )
                    )

                    Spacer(modifier = Modifier.height(8.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedButton(
                            onClick = {
                                targetsInput = "hbpd.org, huntingtonbeachca.gov, volunteer.huntingtonbeachca.gov, losangeles.gov, sf.gov, sandiego.gov"
                            },
                            modifier = Modifier.testTag("load_cities_button")
                        ) {
                            Text("Load Cities", color = NeonCyan)
                        }

                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Checkbox(
                                checked = scanPorts,
                                onCheckedChange = { scanPorts = it },
                                colors = CheckboxDefaults.colors(checkedColor = NeonCyan)
                            )
                            Text("Scan Ports (HTTP/HTTPS)", fontSize = 13.sp, color = TextPrimary)
                        }
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    OutlinedButton(
                        onClick = { showSpecs = !showSpecs },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(imageVector = Icons.Default.List, contentDescription = null, tint = TextSecondary)
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = if (showSpecs) "Hide 100+ Ports & 50+ Path Specs" else "Show 100+ Ports & 50+ Path Specs",
                            color = TextSecondary,
                            fontSize = 12.sp
                        )
                    }

                    if (showSpecs) {
                        Spacer(modifier = Modifier.height(8.dp))
                        Card(
                            colors = CardDefaults.cardColors(containerColor = CyberNavy),
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.padding(10.dp)) {
                                Text("Common Ports Probed (106):", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = NeonOrange)
                                Text("20, 21, 22, 23, 25, 53, 80, 110, 143, 443, 465, 587, 993, 995, 1433, 1521, 3306, 3389, 5432, 6379, 8080, 8443, 27017...", fontSize = 10.sp, color = TextSecondary, fontFamily = FontFamily.Monospace)
                                Spacer(modifier = Modifier.height(6.dp))
                                Text("Admin Paths Swept (56):", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = NeonGreen)
                                Text("/admin, /wp-admin, /administrator, /login, /cpanel, /phpmyadmin, /backup, /.env, /.git/config, /api-docs, /swagger...", fontSize = 10.sp, color = TextSecondary, fontFamily = FontFamily.Monospace)
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Button(
                        onClick = { viewModel.runUltraReconScan(targetsInput, scanPorts) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("run_scan_button"),
                        colors = ButtonDefaults.buttonColors(containerColor = NeonCyan, contentColor = CyberNavy)
                    ) {
                        Icon(imageVector = Icons.Default.Radar, contentDescription = null)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Run Ultra Recon Scan", fontWeight = FontWeight.Bold)
                    }

                    if (reconState is UiState.Loading) {
                        Spacer(modifier = Modifier.height(12.dp))
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.align(Alignment.CenterHorizontally)
                        ) {
                            CircularProgressIndicator(color = NeonCyan, modifier = Modifier.padding(end = 8.dp))
                            Text("Scanning targets & probing sockets...", fontSize = 13.sp, color = TextPrimary)
                        }
                    }

                    if (reconState is UiState.Error) {
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = (reconState as UiState.Error).message,
                            color = MaterialTheme.colorScheme.error,
                            fontSize = 13.sp
                        )
                    }
                }
            }
        }

        item {
            LiveTerminalLog(logs = liveLogs)
        }

        item {
            Text(
                text = "Discovered Assets & Open Ports (${savedLogs.size})",
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = TextPrimary
            )
        }

        if (savedLogs.isEmpty()) {
            item {
                Text(
                    text = "No scan logs compiled yet.",
                    color = TextSecondary,
                    fontSize = 13.sp
                )
            }
        } else {
            items(savedLogs) { log ->
                ReconLogCard(log = log)
            }
        }
    }
}

@Composable
fun ReconLogCard(log: ReconScanLog) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = log.targetHost,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                    color = NeonCyan
                )
                Text(
                    text = log.ipAddress,
                    fontSize = 12.sp,
                    fontFamily = FontFamily.Monospace,
                    color = NeonBlue
                )
            }

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = "Open Ports: ${log.openPorts}",
                fontSize = 12.sp,
                color = if (log.openPorts != "None Detected") NeonGreen else TextSecondary,
                fontWeight = if (log.openPorts != "None Detected") FontWeight.Bold else FontWeight.Normal,
                fontFamily = FontFamily.Monospace
            )

            Spacer(modifier = Modifier.height(4.dp))

            Text(
                text = "Discovered Admin Paths: ${log.discoveredPaths}",
                fontSize = 11.sp,
                color = if (log.discoveredPaths != "None Detected") NeonOrange else TextSecondary,
                fontFamily = FontFamily.Monospace
            )
        }
    }
}
