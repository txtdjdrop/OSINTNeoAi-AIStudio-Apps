package com.example.data

data class AppBookmark(
    val id: String,
    val title: String,
    val url: String,
    val description: String,
    val isTargetApp: Boolean = false,
    val category: String = "AI Studio"
)
