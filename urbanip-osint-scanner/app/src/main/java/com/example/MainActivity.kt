package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DeleteSweep
import androidx.compose.material.icons.filled.Dns
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Radar
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.example.ui.ReconViewModel
import com.example.ui.screens.BulkDomainScreen
import com.example.ui.screens.IpGeoScreen
import com.example.ui.screens.UltraReconScreen
import com.example.ui.theme.CyberCardSurface
import com.example.ui.theme.CyberDarkSurface
import com.example.ui.theme.CyberNavy
import com.example.ui.theme.MyApplicationTheme
import com.example.ui.theme.NeonCyan
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary

enum class NavTab {
    IP_GEO,
    BULK_DOMAIN,
    ULTRA_RECON
}

class MainActivity : ComponentActivity() {
    private val viewModel: ReconViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MyApplicationTheme {
                MainAppScreen(viewModel = viewModel)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MainAppScreen(viewModel: ReconViewModel) {
    var selectedTab by remember { mutableStateOf(NavTab.IP_GEO) }

    Scaffold(
        modifier = Modifier.fillMaxSize(),
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = "OSINT Recon Dashboard",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = NeonCyan
                    )
                },
                actions = {
                    IconButton(
                        onClick = { viewModel.clearDatabase() },
                        modifier = Modifier.testTag("clear_data_button")
                    ) {
                        Icon(
                            imageVector = Icons.Default.DeleteSweep,
                            contentDescription = "Clear Cache",
                            tint = TextSecondary
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = CyberDarkSurface
                )
            )
        },
        bottomBar = {
            NavigationBar(
                containerColor = CyberDarkSurface
            ) {
                NavigationBarItem(
                    selected = selectedTab == NavTab.IP_GEO,
                    onClick = { selectedTab = NavTab.IP_GEO },
                    icon = { Icon(Icons.Default.LocationOn, contentDescription = null) },
                    label = { Text("IP Geo") },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = CyberNavy,
                        selectedTextColor = NeonCyan,
                        indicatorColor = NeonCyan,
                        unselectedIconColor = TextSecondary,
                        unselectedTextColor = TextSecondary
                    ),
                    modifier = Modifier.testTag("tab_ip_geo")
                )

                NavigationBarItem(
                    selected = selectedTab == NavTab.BULK_DOMAIN,
                    onClick = { selectedTab = NavTab.BULK_DOMAIN },
                    icon = { Icon(Icons.Default.Dns, contentDescription = null) },
                    label = { Text("Bulk Domain") },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = CyberNavy,
                        selectedTextColor = NeonCyan,
                        indicatorColor = NeonCyan,
                        unselectedIconColor = TextSecondary,
                        unselectedTextColor = TextSecondary
                    ),
                    modifier = Modifier.testTag("tab_bulk_domain")
                )

                NavigationBarItem(
                    selected = selectedTab == NavTab.ULTRA_RECON,
                    onClick = { selectedTab = NavTab.ULTRA_RECON },
                    icon = { Icon(Icons.Default.Radar, contentDescription = null) },
                    label = { Text("Ultra Recon") },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = CyberNavy,
                        selectedTextColor = NeonCyan,
                        indicatorColor = NeonCyan,
                        unselectedIconColor = TextSecondary,
                        unselectedTextColor = TextSecondary
                    ),
                    modifier = Modifier.testTag("tab_ultra_recon")
                )
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            when (selectedTab) {
                NavTab.IP_GEO -> IpGeoScreen(viewModel = viewModel)
                NavTab.BULK_DOMAIN -> BulkDomainScreen(viewModel = viewModel)
                NavTab.ULTRA_RECON -> UltraReconScreen(viewModel = viewModel)
            }
        }
    }
}

