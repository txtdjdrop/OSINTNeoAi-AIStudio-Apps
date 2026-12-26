package com.example.data

import com.squareup.moshi.Json
import retrofit2.http.GET
import retrofit2.http.Path

data class IpApiResponse(
    val status: String,
    val message: String?,
    val country: String?,
    val regionName: String?,
    val city: String?,
    val lat: Double?,
    val lon: Double?,
    @Json(name = "as") val asn: String?,
    val isp: String?,
    val query: String?
)

interface IpGeoApiService {
    @GET("json/{ip}?fields=status,message,country,regionName,city,lat,lon,as,isp,query")
    suspend fun getIpInfo(@Path("ip") ip: String): IpApiResponse
}
