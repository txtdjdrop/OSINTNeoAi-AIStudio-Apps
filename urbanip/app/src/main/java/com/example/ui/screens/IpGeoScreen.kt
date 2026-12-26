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
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.data.IpGeoRecord
import com.example.ui.ReconViewModel
import com.example.ui.UiState
import com.example.ui.components.WorldMapVisualizer
import com.example.ui.theme.CyberNavy
import com.example.ui.theme.NeonBlue
import com.example.ui.theme.NeonCyan
import com.example.ui.theme.NeonGreen
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary

@Composable
fun IpGeoScreen(
    viewModel: ReconViewModel,
    modifier: Modifier = Modifier
) {
    var ipInput by remember { mutableStateOf("8.8.8.8\n1.1.1.1\n8.8.4.4") }
    val ipGeoState by viewModel.ipGeoState.collectAsStateWithLifecycle()
    val savedRecords by viewModel.ipRecordsFlow.collectAsStateWithLifecycle()

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Text(
                text = "IP Geolocation Engine",
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                color = TextPrimary
            )
            Text(
                text = "Map target IP addresses to geographic city locations with ASN resolution.",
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
                        value = ipInput,
                        onValueChange = { ipInput = it },
                        label = { Text("Enter IP addresses (separated by lines or commas)") },
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("ip_input_field"),
                        maxLines = 4,
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = NeonCyan,
                            unfocusedBorderColor = TextSecondary,
                            focusedLabelColor = NeonCyan
                        )
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    Button(
                        onClick = { viewModel.lookupIps(ipInput) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("geolocate_button"),
                        colors = ButtonDefaults.buttonColors(containerColor = NeonCyan, contentColor = CyberNavy)
                    ) {
                        Icon(imageVector = Icons.Default.Search, contentDescription = null)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(text = "Geolocate IPs", fontWeight = FontWeight.Bold)
                    }

                    if (ipGeoState is UiState.Loading) {
                        Spacer(modifier = Modifier.height(12.dp))
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.align(Alignment.CenterHorizontally)
                        ) {
                            CircularProgressIndicator(color = NeonCyan, modifier = Modifier.padding(end = 8.dp))
                            Text("Querying IP geolocation records...", fontSize = 13.sp, color = TextPrimary)
                        }
                    }

                    if (ipGeoState is UiState.Error) {
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = (ipGeoState as UiState.Error).message,
                            color = MaterialTheme.colorScheme.error,
                            fontSize = 13.sp
                        )
                    }
                }
            }
        }

        item {
            WorldMapVisualizer(records = savedRecords)
        }

        item {
            Text(
                text = "Geo-Inventory Records (${savedRecords.size})",
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = TextPrimary
            )
        }

        if (savedRecords.isEmpty()) {
            item {
                Text(
                    text = "No saved IP geolocation records yet. Tap 'Geolocate IPs' above.",
                    color = TextSecondary,
                    fontSize = 13.sp
                )
            }
        } else {
            items(savedRecords) { record ->
                IpGeoRecordCard(record = record)
            }
        }
    }
}

@Composable
fun IpGeoRecordCard(record: IpGeoRecord) {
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
                    text = record.ip,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                    color = NeonCyan
                )
                Text(
                    text = record.source,
                    fontSize = 11.sp,
                    color = NeonGreen,
                    fontFamily = FontFamily.Monospace
                )
            }

            Spacer(modifier = Modifier.height(6.dp))

            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    imageVector = Icons.Default.LocationOn,
                    contentDescription = null,
                    tint = NeonBlue,
                    modifier = Modifier.padding(end = 4.dp)
                )
                Text(
                    text = "${record.city ?: "Unknown"}, ${record.region ?: "Unknown"}, ${record.country ?: "Unknown"}",
                    fontSize = 13.sp,
                    color = TextPrimary
                )
            }

            Spacer(modifier = Modifier.height(4.dp))

            Text(
                text = "ISP/ASN: ${record.isp ?: "N/A"} (${record.asn ?: "N/A"})",
                fontSize = 12.sp,
                color = TextSecondary,
                fontFamily = FontFamily.Monospace
            )

            if (record.latitude != null && record.longitude != null) {
                Text(
                    text = "Coords: ${record.latitude}, ${record.longitude}",
                    fontSize = 11.sp,
                    color = TextSecondary,
                    fontFamily = FontFamily.Monospace
                )
            }
        }
    }
}
