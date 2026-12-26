package com.example.data

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import kotlinx.coroutines.flow.Flow

@Dao
interface ReconDao {
    @Query("SELECT * FROM ip_geolocation_records ORDER BY timestamp DESC")
    fun getAllIpRecords(): Flow<List<IpGeoRecord>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertIpRecords(records: List<IpGeoRecord>)

    @Query("DELETE FROM ip_geolocation_records")
    suspend fun clearIpRecords()

    @Query("SELECT * FROM domain_scan_records ORDER BY timestamp DESC")
    fun getAllDomainRecords(): Flow<List<DomainScanRecord>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertDomainRecords(records: List<DomainScanRecord>)

    @Query("DELETE FROM domain_scan_records")
    suspend fun clearDomainRecords()

    @Query("SELECT * FROM recon_scan_logs ORDER BY scanTimestamp DESC")
    fun getAllReconLogs(): Flow<List<ReconScanLog>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertReconLog(log: ReconScanLog)

    @Query("DELETE FROM recon_scan_logs")
    suspend fun clearReconLogs()
}
