package com.example.viewmodel

import androidx.lifecycle.ViewModel
import com.example.data.AppBookmark
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

class WebAppViewModel : ViewModel() {

    companion object {
        const val DEFAULT_TARGET_URL = "https://ai.studio/apps/1d24eb99-3bbd-41f5-846f-2557784c21f9"
        const val DEFAULT_USER_AGENT_DESKTOP = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
    }

    private val _currentUrl = MutableStateFlow(DEFAULT_TARGET_URL)
    val currentUrl: StateFlow<String> = _currentUrl.asStateFlow()

    private val _pageTitle = MutableStateFlow("AI Studio WebApp")
    val pageTitle: StateFlow<String> = _pageTitle.asStateFlow()

    private val _isLoading = MutableStateFlow(true)
    val isLoading: StateFlow<Boolean> = _isLoading.asStateFlow()

    private val _progress = MutableStateFlow(0)
    val progress: StateFlow<Int> = _progress.asStateFlow()

    private val _errorMsg = MutableStateFlow<String?>(null)
    val errorMsg: StateFlow<String?> = _errorMsg.asStateFlow()

    private val _canGoBack = MutableStateFlow(false)
    val canGoBack: StateFlow<Boolean> = _canGoBack.asStateFlow()

    private val _canGoForward = MutableStateFlow(false)
    val canGoForward: StateFlow<Boolean> = _canGoForward.asStateFlow()

    private val _isDesktopMode = MutableStateFlow(false)
    val isDesktopMode: StateFlow<Boolean> = _isDesktopMode.asStateFlow()

    private val _keepScreenOn = MutableStateFlow(true)
    val keepScreenOn: StateFlow<Boolean> = _keepScreenOn.asStateFlow()

    private val _bookmarks = MutableStateFlow(
        listOf(
            AppBookmark(
                id = "target_app",
                title = "AI Studio App (1d24eb99)",
                url = DEFAULT_TARGET_URL,
                description = "Target AI Studio application repo",
                isTargetApp = true
            ),
            AppBookmark(
                id = "ai_studio_home",
                title = "Google AI Studio",
                url = "https://ai.studio",
                description = "Google AI Studio Platform"
            ),
            AppBookmark(
                id = "ai_studio_build",
                title = "AI Studio Build",
                url = "https://ai.studio/build",
                description = "AI Studio App Builder"
            )
        )
    )
    val bookmarks: StateFlow<List<AppBookmark>> = _bookmarks.asStateFlow()

    // Trigger WebView refresh count
    private val _reloadTrigger = MutableStateFlow(0)
    val reloadTrigger: StateFlow<Int> = _reloadTrigger.asStateFlow()

    fun loadUrl(url: String) {
        var formatted = url.trim()
        if (!formatted.startsWith("http://") && !formatted.startsWith("https://")) {
            formatted = "https://$formatted"
        }
        _errorMsg.value = null
        _currentUrl.value = formatted
    }

    fun setPageTitle(title: String) {
        if (title.isNotBlank() && !title.startsWith("http")) {
            _pageTitle.value = title
        }
    }

    fun setLoading(loading: Boolean) {
        _isLoading.value = loading
    }

    fun setProgress(newProgress: Int) {
        _progress.value = newProgress
        if (newProgress >= 100) {
            _isLoading.value = false
        }
    }

    fun setNavigationState(canBack: Boolean, canForward: Boolean) {
        _canGoBack.value = canBack
        _canGoForward.value = canForward
    }

    fun setError(message: String?) {
        _errorMsg.value = message
        _isLoading.value = false
    }

    fun clearError() {
        _errorMsg.value = null
    }

    fun reloadPage() {
        _errorMsg.value = null
        _reloadTrigger.value = _reloadTrigger.value + 1
    }

    fun toggleDesktopMode() {
        _isDesktopMode.value = !_isDesktopMode.value
        reloadPage()
    }

    fun toggleKeepScreenOn() {
        _keepScreenOn.value = !_keepScreenOn.value
    }

    fun addBookmark(title: String, url: String) {
        val newBookmark = AppBookmark(
            id = System.currentTimeMillis().toString(),
            title = if (title.isBlank()) url else title,
            url = url,
            description = "Custom saved WebApp"
        )
        _bookmarks.value = _bookmarks.value + newBookmark
    }

    fun removeBookmark(id: String) {
        _bookmarks.value = _bookmarks.value.filter { it.id != id || it.isTargetApp }
    }
}
