package com.example.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.IpGeoRecord
import com.example.ui.theme.NeonCyan
import com.example.ui.theme.NeonGreen
import com.example.ui.theme.TextSecondary

@Composable
fun WorldMapVisualizer(
    records: List<IpGeoRecord>,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceVariant
        )
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(10.dp)
                        .clip(CircleShape)
                        .background(NeonGreen)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "GEOGRAPHIC COORDINATE MATRIX",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                    color = NeonCyan
                )
            }
            Spacer(modifier = Modifier.height(12.dp))

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(180.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xFF091124)),
                contentAlignment = Alignment.Center
            ) {
                // Tactical Radar grid canvas with plotted IP nodes
                Canvas(modifier = Modifier.matchParentSize()) {
                    val w = size.width
                    val h = size.height

                    // Grid lines
                    val stepX = w / 8
                    val stepY = h / 5
                    for (i in 1..7) {
                        drawLine(
                            color = Color(0xFF1E2D4A),
                            start = Offset(i * stepX, 0f),
                            end = Offset(i * stepX, h),
                            strokeWidth = 1f
                        )
                    }
                    for (j in 1..4) {
                        drawLine(
                            color = Color(0xFF1E2D4A),
                            start = Offset(0f, j * stepY),
                            end = Offset(w, j * stepY),
                            strokeWidth = 1f
                        )
                    }

                    // Equator and Meridian line
                    drawLine(
                        color = Color(0xFF2A426A),
                        start = Offset(0f, h / 2),
                        end = Offset(w, h / 2),
                        strokeWidth = 1.5f
                    )
                    drawLine(
                        color = Color(0xFF2A426A),
                        start = Offset(w / 2, 0f),
                        end = Offset(w / 2, h),
                        strokeWidth = 1.5f
                    )

                    // Plot Lat/Lon points
                    records.forEach { record ->
                        val lat = record.latitude ?: 0.0
                        val lon = record.longitude ?: 0.0

                        // Map Lat (-90 to 90) -> Y (h to 0)
                        val y = (h / 2) - ((lat / 90.0) * (h / 2)).toFloat()
                        // Map Lon (-180 to 180) -> X (0 to w)
                        val x = (w / 2) + ((lon / 180.0) * (w / 2)).toFloat()

                        drawCircle(
                            color = Color(0x4000E5FF),
                            radius = 16f,
                            center = Offset(x, y)
                        )
                        drawCircle(
                            color = Color(0xFF00E5FF),
                            radius = 6f,
                            center = Offset(x, y)
                        )
                    }
                }

                if (records.isEmpty()) {
                    Text(
                        text = "No active location nodes mapped",
                        color = TextSecondary,
                        fontSize = 12.sp,
                        fontFamily = FontFamily.Monospace
                    )
                }
            }
        }
    }
}
