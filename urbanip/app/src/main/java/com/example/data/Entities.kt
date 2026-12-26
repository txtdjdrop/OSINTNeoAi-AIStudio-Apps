package com.example.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "ip_geolocation_records")
data class IpGeoRecord(
    @PrimaryKey val ip: String,
    val city: String?,
    val region: String?,
    val country: String?,
    val latitude: Double?,
    val longitude: Double?,
    val asn: String?,
    val isp: String?,
    val source: String,
    val timestamp: Long = System.currentTimeMillis()
)

@Entity(tableName = "domain_scan_records")
data class DomainScanRecord(
    @PrimaryKey val domain: String,
    val aRecords: String, // Comma separated
    val mxRecords: String, // Comma separated
    val nsRecords: String, // Comma separated
    val classifications: String, // Comma separated
    val timestamp: Long = System.currentTimeMillis()
)

@Entity(tableName = "recon_scan_logs")
data class ReconScanLog(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val targetHost: String,
    val ipAddress: String,
    val openPorts: String,
    val discoveredPaths: String,
    val scanTimestamp: Long = System.currentTimeMillis()
)
