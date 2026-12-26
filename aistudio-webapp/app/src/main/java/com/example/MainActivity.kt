package com.example

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.WindowManager
import android.webkit.WebView
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Scaffold
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.ui.components.BookmarkLauncherSheet
import com.example.ui.components.WebAppNavigationBar
import com.example.ui.components.WebAppSettingsDialog
import com.example.ui.components.WebAppTopBar
import com.example.ui.components.WebAppWebView
import com.example.ui.theme.MyApplicationTheme
import com.example.viewmodel.WebAppViewModel
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {

    private val viewModel: WebAppViewModel by viewModels()

    @OptIn(ExperimentalMaterial3Api::class)
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            val currentUrl by viewModel.currentUrl.collectAsStateWithLifecycle()
            val pageTitle by viewModel.pageTitle.collectAsStateWithLifecycle()
            val isLoading by viewModel.isLoading.collectAsStateWithLifecycle()
            val progress by viewModel.progress.collectAsStateWithLifecycle()
            val errorMsg by viewModel.errorMsg.collectAsStateWithLifecycle()
            val canGoBack by viewModel.canGoBack.collectAsStateWithLifecycle()
            val canGoForward by viewModel.canGoForward.collectAsStateWithLifecycle()
            val isDesktopMode by viewModel.isDesktopMode.collectAsStateWithLifecycle()
            val keepScreenOn by viewModel.keepScreenOn.collectAsStateWithLifecycle()
            val bookmarks by viewModel.bookmarks.collectAsStateWithLifecycle()
            val reloadTrigger by viewModel.reloadTrigger.collectAsStateWithLifecycle()

            // Keep screen on flag management
            LaunchedEffect(keepScreenOn) {
                if (keepScreenOn) {
                    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                } else {
                    window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                }
            }

            var webViewRef by remember { mutableStateOf<WebView?>(null) }
            var showBookmarkSheet by remember { mutableStateOf(false) }
            var showSettingsDialog by remember { mutableStateOf(false) }
            val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
            val scope = rememberCoroutineScope()

            MyApplicationTheme {
                Scaffold(
                    topBar = {
                        WebAppTopBar(
                            title = pageTitle,
                            currentUrl = currentUrl,
                            isDesktopMode = isDesktopMode,
                            isLoading = isLoading,
                            onRefresh = { viewModel.reloadPage() },
                            onToggleDesktopMode = { viewModel.toggleDesktopMode() },
                            onShare = { shareUrl(currentUrl) },
                            onOpenSettings = { showSettingsDialog = true }
                        )
                    },
                    bottomBar = {
                        WebAppNavigationBar(
                            canGoBack = canGoBack,
                            canGoForward = canGoForward,
                            onBack = { webViewRef?.goBack() },
                            onForward = { webViewRef?.goForward() },
                            onTargetAppHome = { viewModel.loadUrl(WebAppViewModel.DEFAULT_TARGET_URL) },
                            onOpenBookmarkHub = { showBookmarkSheet = true },
                            onOpenExternal = { openInExternalBrowser(currentUrl) }
                        )
                    },
                    modifier = Modifier.fillMaxSize()
                ) { innerPadding ->
                    WebAppWebView(
                        url = currentUrl,
                        viewModel = viewModel,
                        isLoading = isLoading,
                        progress = progress,
                        errorMsg = errorMsg,
                        isDesktopMode = isDesktopMode,
                        reloadTrigger = reloadTrigger,
                        onOpenExternal = { openInExternalBrowser(it) },
                        onWebViewCreated = { webViewRef = it },
                        modifier = Modifier.padding(innerPadding)
                    )

                    // Bookmark Launcher Sheet
                    if (showBookmarkSheet) {
                        BookmarkLauncherSheet(
                            sheetState = sheetState,
                            bookmarks = bookmarks,
                            currentUrl = currentUrl,
                            onSelectBookmark = { viewModel.loadUrl(it.url) },
                            onAddBookmark = { title, url -> viewModel.addBookmark(title, url) },
                            onRemoveBookmark = { id -> viewModel.removeBookmark(id) },
                            onDismiss = {
                                scope.launch { sheetState.hide() }.invokeOnCompletion {
                                    showBookmarkSheet = false
                                }
                            }
                        )
                    }

                    // Settings Dialog
                    if (showSettingsDialog) {
                        WebAppSettingsDialog(
                            isDesktopMode = isDesktopMode,
                            keepScreenOn = keepScreenOn,
                            currentUrl = currentUrl,
                            onToggleDesktopMode = { viewModel.toggleDesktopMode() },
                            onToggleKeepScreenOn = { viewModel.toggleKeepScreenOn() },
                            onLoadUrl = { viewModel.loadUrl(it) },
                            onDismiss = { showSettingsDialog = false }
                        )
                    }
                }
            }
        }
    }

    private fun openInExternalBrowser(url: String) {
        try {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
            startActivity(intent)
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    private fun shareUrl(url: String) {
        try {
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_SUBJECT, "AI Studio WebApp")
                putExtra(Intent.EXTRA_TEXT, url)
            }
            startActivity(Intent.createChooser(intent, "Share AI Studio App Link"))
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }
}

