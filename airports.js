// One line per country: region | country | CODE,name,longitude,latitude,city size in millions; ...
const AIRPORT_DATA = `
NA|USA|ORD,Chicago,-87.9,41.98,9.5;JFK,New York,-73.78,40.64,19;LAX,Los Angeles,-118.4,33.94,13;ATL,Atlanta,-84.43,33.64,6;DFW,Dallas,-97.04,32.9,8;DEN,Denver,-104.67,39.86,3;SFO,San Francisco,-122.38,37.62,7;SEA,Seattle,-122.31,47.45,4;MIA,Miami,-80.29,25.8,6;BOS,Boston,-71.01,42.36,5;DCA,Washington,-77.04,38.85,6;DTW,Detroit,-83.35,42.21,4.3;MSP,Minneapolis,-93.22,44.88,3.7;MKE,Milwaukee,-87.9,42.95,1.6;CLE,Cleveland,-81.85,41.41,2;LGA,New York LaGuardia,-73.87,40.78,8;MDW,Chicago Midway,-87.75,41.79,3;IND,Indianapolis,-86.29,39.72,2.1;STL,St. Louis,-90.37,38.75,2.8;PIT,Pittsburgh,-80.23,40.49,2.4;CMH,Columbus,-82.89,40,2.1;PHL,Philadelphia,-75.24,39.87,6;CLT,Charlotte,-80.94,35.21,2.7;MCO,Orlando,-81.31,28.43,4;IAH,Houston,-95.34,29.98,7;BNA,Nashville,-86.68,36.12,2;MCI,Kansas City,-94.71,39.3,2.2;MSY,New Orleans,-90.26,29.99,1.3;PHX,Phoenix,-112.01,33.43,5;LAS,Las Vegas,-115.15,36.08,3;SAN,San Diego,-117.19,32.73,3.3;ANC,Anchorage,-149.99,61.17,1;HNL,Honolulu,-157.92,21.32,1.4;RFD,Rockford,-89.1,42.2,0.6;MSN,Madison,-89.34,43.14,0.9;GRR,Grand Rapids,-85.52,42.88,1.1;DSM,Des Moines,-93.66,41.53,0.8;CVG,Cincinnati,-84.67,39.05,2.2;SDF,Louisville,-85.74,38.17,1.4;OMA,Omaha,-95.89,41.3,1;MEM,Memphis,-89.98,35.04,1.3;BUF,Buffalo,-78.73,42.94,1.2;BWI,Baltimore,-76.67,39.18,2.8;RDU,Raleigh,-78.79,35.88,2;TPA,Tampa,-82.53,27.98,3.2;FLL,Fort Lauderdale,-80.15,26.07,3;AUS,Austin,-97.67,30.19,2.4;SAT,San Antonio,-98.47,29.53,2.6;SLC,Salt Lake City,-111.98,40.79,1.3;PDX,Portland,-122.6,45.59,2.5;SMF,Sacramento,-121.59,38.7,2.4
NA|Canada|YYZ,Toronto,-79.63,43.68,6.5;YUL,Montreal,-73.74,45.47,4.3;YVR,Vancouver,-123.18,49.19,2.6;YOW,Ottawa,-75.67,45.32,1.5;YYC,Calgary,-114.01,51.11,1.6;YHZ,Halifax,-63.51,44.88,0.5
CA|Mexico|MEX,Mexico City,-99.07,19.44,22;CUN,Cancún,-86.88,21.04,2;GDL,Guadalajara,-103.31,20.52,5;MTY,Monterrey,-100.11,25.78,5
CA|Cuba|HAV,Havana,-82.41,22.99,2
CA|Puerto Rico|SJU,San Juan,-66,18.44,2
CA|Panama|PTY,Panama City,-79.38,9.07,2
CA|Costa Rica|SJO,San José,-84.21,9.99,1.4
CA|Bahamas|NAS,Nassau,-77.47,25.04,0.4
CA|Guatemala|GUA,Guatemala City,-90.53,14.58,3
CA|El Salvador|SAL,San Salvador,-89.06,13.44,1.8
CA|Honduras|TGU,Tegucigalpa,-87.22,14.06,1.5
CA|Nicaragua|MGA,Managua,-86.17,12.14,1.4
CA|Belize|BZE,Belize City,-88.31,17.54,0.2
CA|Jamaica|KIN,Kingston,-76.79,17.94,1.2
CA|Dominican Republic|SDQ,Santo Domingo,-69.67,18.43,3.5
CA|Haiti|PAP,Port-au-Prince,-72.29,18.58,2.8
CA|Barbados|BGI,Bridgetown,-59.49,13.07,0.3
CA|Trinidad and Tobago|POS,Port of Spain,-61.34,10.6,0.6
CA|Antigua and Barbuda|ANU,Antigua,-61.79,17.14,0.1
SA|Brazil|GRU,São Paulo,-46.47,-23.43,22;GIG,Rio de Janeiro,-43.25,-22.81,13;BSB,Brasília,-47.92,-15.87,4.7
SA|Argentina|EZE,Buenos Aires,-58.54,-34.82,15
SA|Colombia|BOG,Bogotá,-74.15,4.7,11
SA|Peru|LIM,Lima,-77.11,-12.02,11
SA|Chile|SCL,Santiago,-70.79,-33.39,7
SA|Ecuador|UIO,Quito,-78.36,-0.13,2
SA|Venezuela|CCS,Caracas,-67,10.6,3
SA|Uruguay|MVD,Montevideo,-56.03,-34.84,1.7
SA|Bolivia|VVI,Santa Cruz,-63.14,-17.64,1.8
SA|Paraguay|ASU,Asunción,-57.52,-25.24,2.3
SA|Guyana|GEO,Georgetown,-58.25,6.5,0.4
SA|Suriname|PBM,Paramaribo,-55.19,5.45,0.3
EU|United Kingdom|LHR,London,-0.45,51.47,14;MAN,Manchester,-2.27,53.35,2.8;EDI,Edinburgh,-3.37,55.95,0.9
EU|France|CDG,Paris,2.55,49.01,11
EU|Germany|FRA,Frankfurt,8.57,50.03,6;MUC,Munich,11.79,48.35,3;BER,Berlin,13.5,52.36,4.5
EU|Spain|MAD,Madrid,-3.57,40.47,7;BCN,Barcelona,2.08,41.3,5.6
EU|Turkey|IST,Istanbul,28.8,41.26,15
EU|Netherlands|AMS,Amsterdam,4.76,52.31,5
EU|Ireland|DUB,Dublin,-6.27,53.42,2
EU|Iceland|KEF,Reykjavik,-22.6,63.99,1
EU|Italy|FCO,Rome,12.25,41.8,4.3;MXP,Milan,8.72,45.63,4.3
EU|Switzerland|ZRH,Zurich,8.55,47.46,2
EU|Denmark|CPH,Copenhagen,12.66,55.62,2
EU|Greece|ATH,Athens,23.94,37.94,3.2
EU|Belgium|BRU,Brussels,4.48,50.9,2
EU|Portugal|LIS,Lisbon,-9.13,38.77,2.9
EU|Austria|VIE,Vienna,16.57,48.11,2.9
EU|Czech Republic|PRG,Prague,14.26,50.1,2.7
EU|Norway|OSL,Oslo,11.1,60.19,1.7
EU|Sweden|ARN,Stockholm,17.92,59.65,2.4
EU|Finland|HEL,Helsinki,24.96,60.32,1.5
EU|Poland|WAW,Warsaw,20.97,52.17,3
EU|Hungary|BUD,Budapest,19.26,47.44,3
EU|Romania|OTP,Bucharest,26.1,44.57,2.3
EU|Russia|SVO,Moscow,37.41,55.97,17;VVO,Vladivostok,132.15,43.4,0.6
EU|Albania|TIA,Tirana,19.72,41.41,0.9
EU|Armenia|EVN,Yerevan,44.4,40.15,1.1
EU|Azerbaijan|GYD,Baku,50.05,40.47,2.3
EU|Belarus|MSQ,Minsk,28.03,53.88,2
EU|Bosnia and Herzegovina|SJJ,Sarajevo,18.33,43.82,0.5
EU|Bulgaria|SOF,Sofia,23.41,42.69,1.5
EU|Croatia|ZAG,Zagreb,16.07,45.74,1
EU|Cyprus|LCA,Larnaca,33.62,34.88,0.9
EU|Estonia|TLL,Tallinn,24.83,59.41,0.6
EU|Georgia|TBS,Tbilisi,44.95,41.67,1.2
EU|Latvia|RIX,Riga,23.97,56.92,0.9
EU|Lithuania|VNO,Vilnius,25.29,54.63,0.7
EU|Luxembourg|LUX,Luxembourg,6.21,49.63,0.6
EU|Malta|MLA,Malta,14.48,35.86,0.5
EU|Moldova|KIV,Chisinau,28.93,46.93,0.7
EU|Montenegro|TGD,Podgorica,19.25,42.36,0.2
EU|North Macedonia|SKP,Skopje,21.62,41.96,0.6
EU|Serbia|BEG,Belgrade,20.31,44.82,1.7
EU|Slovakia|BTS,Bratislava,17.21,48.17,0.6
EU|Slovenia|LJU,Ljubljana,14.46,46.22,0.5
EU|Ukraine|KBP,Kyiv,30.89,50.35,3
EU|Kosovo|PRN,Pristina,21.04,42.57,0.5
NE|United Arab Emirates|DXB,Dubai,55.36,25.25,5;AUH,Abu Dhabi,54.65,24.43,1.5
NE|India|DEL,Delhi,77.1,28.56,31;BOM,Mumbai,72.87,19.09,21;BLR,Bangalore,77.71,13.2,13;MAA,Chennai,80.17,12.99,11
NE|Israel|TLV,Tel Aviv,34.89,32,4
NE|Qatar|DOH,Doha,51.61,25.27,2.4
NE|Saudi Arabia|RUH,Riyadh,46.7,24.96,7.5
NE|Pakistan|KHI,Karachi,67.16,24.91,16
NE|Uzbekistan|TAS,Tashkent,69.28,41.26,2.6
NE|Sri Lanka|CMB,Colombo,79.88,7.18,2
NE|Bangladesh|DAC,Dhaka,90.4,23.84,21
NE|Afghanistan|KBL,Kabul,69.21,34.57,4.5
NE|Bahrain|BAH,Bahrain,50.63,26.27,1.5
NE|Iran|IKA,Tehran,51.15,35.42,9.5
NE|Iraq|BGW,Baghdad,44.23,33.26,7.5
NE|Jordan|AMM,Amman,35.99,31.72,4
NE|Kuwait|KWI,Kuwait City,47.97,29.23,3
NE|Kyrgyzstan|FRU,Bishkek,74.48,43.06,1.1
NE|Lebanon|BEY,Beirut,35.49,33.82,2.4
NE|Maldives|MLE,Malé,73.53,4.19,0.2
NE|Nepal|KTM,Kathmandu,85.36,27.7,1.5
NE|Oman|MCT,Muscat,58.28,23.59,1.6
NE|Syria|DAM,Damascus,36.52,33.41,2.5
NE|Tajikistan|DYU,Dushanbe,68.82,38.54,0.9
NE|Turkmenistan|ASB,Ashgabat,58.36,37.99,1
NE|Yemen|SAH,Sanaa,44.22,15.48,3
NE|Kazakhstan|ALA,Almaty,77.04,43.35,2
AF|South Africa|JNB,Johannesburg,28.24,-26.13,10;CPT,Cape Town,18.6,-33.97,5
AF|Egypt|CAI,Cairo,31.4,30.12,21
AF|Kenya|NBO,Nairobi,36.93,-1.32,5
AF|Nigeria|LOS,Lagos,3.32,6.58,15
AF|Morocco|CMN,Casablanca,-7.59,33.37,4
AF|Algeria|ALG,Algiers,3.22,36.69,3
AF|Ethiopia|ADD,Addis Ababa,38.8,8.98,5
AF|Ghana|ACC,Accra,-0.17,5.6,2.5
AF|Tanzania|DAR,Dar es Salaam,39.2,-6.88,7
AF|Angola|LAD,Luanda,13.23,-8.86,8
AF|Benin|COO,Cotonou,2.38,6.36,1.2
AF|Botswana|GBE,Gaborone,25.92,-24.56,0.3
AF|Burkina Faso|OUA,Ouagadougou,-1.51,12.35,3
AF|Cameroon|DLA,Douala,9.72,4.01,4
AF|Cape Verde|RAI,Praia,-23.49,14.92,0.2
AF|Rwanda|KGL,Kigali,30.14,-1.97,1.3
AF|Senegal|DKR,Dakar,-17.07,14.67,3.4
AF|Ivory Coast|ABJ,Abidjan,-3.93,5.26,5.6
AF|Zambia|LUN,Lusaka,28.45,-15.33,3
AF|Zimbabwe|HRE,Harare,31.09,-17.93,2
AF|Tunisia|TUN,Tunis,10.23,36.85,2.4
AF|Libya|TIP,Tripoli,13.16,32.66,1.2
AF|Sudan|KRT,Khartoum,32.55,15.59,6
AF|Uganda|EBB,Entebbe,32.44,0.04,3.5
AF|DR Congo|FIH,Kinshasa,15.44,-4.39,15
AF|Mauritius|MRU,Mauritius,57.68,-20.43,0.6
AF|Madagascar|TNR,Antananarivo,47.48,-18.8,3.5
AF|Mozambique|MPM,Maputo,32.57,-25.92,1.8
AF|Namibia|WDH,Windhoek,17.47,-22.48,0.5
AF|Seychelles|SEZ,Seychelles,55.52,-4.67,0.2
AF|Mali|BKO,Bamako,-7.95,12.53,2.8
AF|Sierra Leone|FNA,Freetown,-13.2,8.62,1.2
EA|Singapore|SIN,Singapore,103.99,1.36,6
EA|Hong Kong|HKG,Hong Kong,113.91,22.31,8
EA|Japan|HND,Tokyo,139.78,35.55,37;KIX,Osaka,135.24,34.43,19;CTS,Sapporo,141.69,42.78,2.6
EA|Australia|SYD,Sydney,151.18,-33.95,5;MEL,Melbourne,144.84,-37.67,5;PER,Perth,115.97,-31.94,2.1;BNE,Brisbane,153.12,-27.38,2.6;ADL,Adelaide,138.53,-34.95,1.4
EA|South Korea|ICN,Seoul,126.45,37.46,25
EA|China|PEK,Beijing,116.6,40.08,21;PVG,Shanghai,121.81,31.14,28;CAN,Guangzhou,113.3,23.39,18;CTU,Chengdu,103.95,30.58,16
EA|Thailand|BKK,Bangkok,100.75,13.69,11
EA|Malaysia|KUL,Kuala Lumpur,101.71,2.75,8
EA|Indonesia|CGK,Jakarta,106.66,-6.13,11;DPS,Bali,115.17,-8.75,1.5
EA|Philippines|MNL,Manila,121.02,14.51,14
EA|Vietnam|SGN,Ho Chi Minh City,106.65,10.82,9;HAN,Hanoi,105.8,21.22,8
EA|Taiwan|TPE,Taipei,121.23,25.08,7
EA|Macao|MFM,Macao,113.59,22.15,0.7
EA|Cambodia|PNH,Phnom Penh,104.84,11.55,2.3
EA|Laos|VTE,Vientiane,102.56,17.99,1
EA|Myanmar|RGN,Yangon,96.13,16.91,5.5
EA|Brunei|BWN,Bandar Seri Begawan,114.93,4.94,0.4
EA|Mongolia|ULN,Ulaanbaatar,106.77,47.84,1.6
EA|North Korea|FNJ,Pyongyang,125.67,39.22,3
EA|Bhutan|PBH,Paro,89.42,27.4,0.1
EA|Timor-Leste|DIL,Dili,125.53,-8.55,0.3
OC|New Zealand|AKL,Auckland,174.79,-37.01,1.7;CHC,Christchurch,172.53,-43.49,0.5
OC|Fiji|NAN,Fiji,177.44,-17.76,0.3
OC|French Polynesia|PPT,Tahiti,-149.61,-17.55,0.2
OC|Papua New Guinea|POM,Port Moresby,147.22,-9.44,0.4
OC|Samoa|APW,Apia,-171.99,-13.83,0.1
OC|Tonga|TBU,Tonga,-175.15,-21.24,0.1
OC|Vanuatu|VLI,Port Vila,168.32,-17.7,0.1
OC|Solomon Islands|HIR,Honiara,160.05,-9.43,0.1
OC|Kiribati|TRW,Tarawa,173.15,1.38,0.1
`;
const REGION_NAMES = {NA:'North America', CA:'Central America', SA:'South America', EU:'Europe', NE:'Near East', AF:'Africa', EA:'East Asia', OC:'Oceania'};
const C = {}, COUNTRY = {}, REGION = {}; // C[code] = [name, longitude, latitude, size]
for (const line of AIRPORT_DATA.trim().split('\n')) {
  const [region, country, list] = line.split('|');
  REGION[country] = REGION_NAMES[region];
  for (const item of list.split(';')) {
    const [code, name, lon, lat, size] = item.split(',');
    C[code] = [name, +lon, +lat, +size]; COUNTRY[code] = country;
  }
}
// Longest open runway in meters, from OurAirports (public domain).
const RUNWAY = {};
for (const x of 'ORD3962 JFK4423 LAX3930 ATL3776 DFW4085 DEN4877 SFO3618 SEA3627 MIA3967 BOS3073 DCA2185 DTW3659 MSP3355 MKE3045 CLE3034 LGA2134 MDW1988 IND3414 STL3359 PIT3505 CMH3083 PHL3658 CLT3048 MCO3659 IAH3658 BNA3362 MCI3292 MSY3080 PHX3502 LAS4522 SAN2865 ANC3780 HNL3767 RFD3049 MSN2745 GRR3048 DSM2744 CVG3658 SDF3623 OMA2896 MEM3389 BUF2691 BWI3201 RDU3048 TPA3353 FLL2743 AUS3734 SAT2592 SLC3658 PDX3353 SMF2623 YYZ3389 YUL3353 YVR3505 YOW3050 YYC4267 YHZ3200 MEX3952 CUN3500 GDL4000 MTY3000 HAV4000 SJU3170 PTY3050 SJO3012 NAS3385 GUA2987 SAL3200 TGU1863 MGA2442 BZE2950 KIN2713 SDQ3353 PAP3040 BGI3353 POS3200 ANU2744 GRU3700 GIG4000 BSB3300 EZE3300 BOG3800 LIM3507 SCL3750 UIO4098 CCS3500 MVD3200 VVI3500 ASU3352 GEO3360 PBM3480 LHR3901 MAN3050 EDI2558 CDG4215 FRA4000 MUC4000 BER4000 MAD4350 BCN3353 IST4100 AMS3800 DUB3110 KEF3065 FCO3902 MXP3920 ZRH3700 CPH3600 ATH4000 BRU3638 LIS3810 VIE3600 PRG3715 OSL3600 ARN3301 HEL3500 WAW3690 BUD3707 OTP3500 SVO3700 VVO3500 TIA3000 EVN3850 GYD4000 MSQ3700 SJJ2641 SOF3600 ZAG3252 LCA2994 TLL3480 TBS3000 RIX3200 VNO2515 LUX4000 MLA3350 KIV3590 TGD2500 SKP2950 BEG3500 BTS3190 LJU3300 KBP4000 PRN3040 DXB4447 AUH4106 DEL4430 BOM3509 BLR4000 MAA3661 TLV4062 DOH4850 RUH4205 KHI3400 TAS4000 CMB3350 DAC3200 KBL3500 BAH3956 IKA4198 BGW4000 AMM3660 KWI4580 FRU4204 BEY3800 MLE3400 KTM3350 MCT4080 DAM3600 DYU3100 ASB3800 SAH3252 ALA4500 JNB4418 CPT3201 CAI4000 NBO4117 LOS3900 CMN3720 ALG3500 ADD3800 ACC3403 DAR3000 LAD3716 COO2410 GBE4000 OUA3000 DLA2850 RAI2100 KGL3500 DKR3490 ABJ3000 LUN3962 HRE4725 TUN3200 TIP3600 KRT2972 EBB3658 FIH4000 MRU3370 TNR3100 MPM3660 WDH4575 SEZ2987 BKO3200 FNA3200 SIN4000 HKG3800 HND3360 KIX4000 CTS3000 SYD3962 MEL3657 PER3444 BNE3560 ADL3100 ICN4000 PEK3800 PVG4000 CAN3800 CTU3600 BKK4000 KUL4124 CGK3660 DPS2984 MNL3737 SGN3800 HAN3800 TPE3660 MFM3214 PNH3000 VTE3000 RGN3414 BWN3658 ULN3100 FNJ3502 PBH2265 DIL1849 AKL3635 CHC3288 NAN3273 PPT3463 POM2750 APW3000 TBU2681 VLI2600 HIR2200 TRW2011'.split(' ')) RUNWAY[x.slice(0,3)] = +x.slice(3);
