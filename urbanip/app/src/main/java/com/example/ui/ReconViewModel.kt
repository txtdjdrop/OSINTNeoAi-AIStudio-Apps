package com.example.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.AppDatabase
import com.example.data.DomainScanRecord
import com.example.data.IpGeoRecord
import com.example.data.ReconRepository
import com.example.data.ReconScanLog
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

sealed interface UiState<out T> {
    object Idle : UiState<Nothing>
    object Loading : UiState<Nothing>
    data class Success<T>(val data: T) : UiState<T>
    data class Error(val message: String) : UiState<Nothing>
}

class ReconViewModel(application: Application) : AndroidViewModel(application) {

    private val repository: ReconRepository

    init {
        val dao = AppDatabase.getDatabase(application).reconDao()
        repository = ReconRepository(dao)
    }

    val ipRecordsFlow: StateFlow<List<IpGeoRecord>> = repository.allIpRecords
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val domainRecordsFlow: StateFlow<List<DomainScanRecord>> = repository.allDomainRecords
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val reconLogsFlow: StateFlow<List<ReconScanLog>> = repository.allReconLogs
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    private val _ipGeoState = MutableStateFlow<UiState<List<IpGeoRecord>>>(UiState.Idle)
    val ipGeoState: StateFlow<UiState<List<IpGeoRecord>>> = _ipGeoState.asStateFlow()

    private val _domainScanState = MutableStateFlow<UiState<List<DomainScanRecord>>>(UiState.Idle)
    val domainScanState: StateFlow<UiState<List<DomainScanRecord>>> = _domainScanState.asStateFlow()

    private val _reconScanState = MutableStateFlow<UiState<List<ReconScanLog>>>(UiState.Idle)
    val reconScanState: StateFlow<UiState<List<ReconScanLog>>> = _reconScanState.asStateFlow()

    private val _liveLogs = MutableStateFlow<List<String>>(emptyList())
    val liveLogs: StateFlow<List<String>> = _liveLogs.asStateFlow()

    fun lookupIps(ipInput: String) {
        val ipList = ipInput.replace(",", "\n").split("\n").map { it.trim() }.filter { it.isNotEmpty() }
        if (ipList.isEmpty()) {
            _ipGeoState.value = UiState.Error("Please supply at least one valid IP address.")
            return
        }

        viewModelScope.launch {
            _ipGeoState.value = UiState.Loading
            try {
                val results = repository.lookupIps(ipList)
                _ipGeoState.value = UiState.Success(results)
            } catch (e: Exception) {
                _ipGeoState.value = UiState.Error(e.message ?: "Failed to geolocate IPs.")
            }
        }
    }

    fun scanDomains(domainsInput: String) {
        val domainList = domainsInput.replace(",", "\n").split("\n").map { it.trim() }.filter { it.isNotEmpty() }
        if (domainList.isEmpty()) {
            _domainScanState.value = UiState.Error("Please enter at least one domain.")
            return
        }

        viewModelScope.launch {
            _domainScanState.value = UiState.Loading
            try {
                val results = repository.scanDomains(domainList)
                _domainScanState.value = UiState.Success(results)
            } catch (e: Exception) {
                _domainScanState.value = UiState.Error(e.message ?: "Failed to scan domains.")
            }
        }
    }

    fun runPresetCaliforniaScan() {
        val presets = listOf(
            "losangeles.gov", "sf.gov", "sandiego.gov", "sanjoseca.gov", "sacramento.gov"
        )
        scanDomains(presets.joinToString("\n"))
    }

    fun runUltraReconScan(targetsInput: String, scanPorts: Boolean) {
        val targetList = targetsInput.split(",").map { it.trim() }.filter { it.isNotEmpty() }
        if (targetList.isEmpty()) {
            _reconScanState.value = UiState.Error("Please supply at least one valid target host.")
            return
        }

        viewModelScope.launch {
            _reconScanState.value = UiState.Loading
            _liveLogs.value = emptyList()

            try {
                val results = repository.runUltraReconScan(
                    targetHosts = targetList,
                    scanPorts = scanPorts,
                    onLogUpdate = { newLog ->
                        _liveLogs.value = _liveLogs.value + newLog
                    }
                )
                _reconScanState.value = UiState.Success(results)
            } catch (e: Exception) {
                _reconScanState.value = UiState.Error(e.message ?: "Scan encountered an error.")
            }
        }
    }

    fun clearDatabase() {
        viewModelScope.launch {
            repository.clearAll()
            _ipGeoState.value = UiState.Idle
            _domainScanState.value = UiState.Idle
            _reconScanState.value = UiState.Idle
            _liveLogs.value = emptyList()
        }
    }
}
