/* Amadeus Formatter - noyau partagé (popup + content script) */
(function (root) {
  'use strict';

  const SEP = '='.repeat(58);

  // Aéroports algériens. Un vol dont le départ est ici = "depuis l'Algérie".
  let DOMESTIC = new Set((
    'ALG ORN CZL AAE TLM BJA SKI GJL HME TMR TGR BLJ BSK CFK ELU ELG GHA INZ LOO ' +
    'MZW QSF TEE TID TIN TMX VVZ AZR BMW OGX TAF BFW DJG HRM IAM CBH'
  ).split(' '));

  // Destinations dont le billet doit être payé en devises (liste officielle : Asie, Amérique, Océanie + Canada et Chine)
  let ACD_DEST = new Set(('AAA AAF AAO AAP AAT AAV AAX AAZ ABE ABH ABI ABL ABM ABQ ABR ABX ABY ACA ACD ACF ACJ ACK ACN ACR ACT ACV ACX ACY ADK ADL ADM ADP ADQ ADS ADT ADW ADZ AEB AEP AET AEX AFA AFL AFW AGC AGJ AGN AGR AGS AGT AGU AGV AGX AHE AHJ AHN AHS AIA AID AIK AIN AIP AIR AIZ AJL AJU AKA AKB AKC AKD AKI AKJ AKK AKL AKN AKO AKP AKU AKV ALB ALE ALH ALI ALM ALN ALO ALR ALS ALW ALX AMA AMD AMN AMT AMZ ANB ANC AND ANF ANI ANN ANP ANQ ANS ANV AOG AOH AOJ AOL AOO AOP AOR AOU APA APC APF APG API APK APN APO APQ APT APW APZ AQA AQB AQG AQP ARA ARB ARC ARE ARI ARM ARR ART ARU ARV ARY ASD ASE ASH ASJ ASN ASP AST ASU ATA ATC ATF ATI ATK ATL ATM ATO ATQ ATW ATY AUA AUC AUG AUK AUO AUQ AUS AUU AUW AUX AUY AVA AVI AVK AVL AVO AVP AVV AVW AVX AWD AXF AXJ AXM AXN AXP AXR AXT AYO AYP AYQ AYS AZA AZO AZS BAB BAD BAF BAG BAI BAQ BAR BAT BAU BAV BAZ BBA BBC BBD BBI BBL BBM BBN BBX BCA BCD BCE BCI BCL BCT BDB BDD BDE BDL BDP BDQ BDR BEC BED BEF BEK BEL BEO BEP BET BEU BFD BFF BFH BFI BFJ BFK BFL BFM BFP BFT BFU BFV BGA BGD BGE BGI BGL BGM BGR BGX BHB BHE BHG BHI BHJ BHM BHO BHP BHQ BHR BHS BHU BHY BID BIF BIG BIH BIL BIM BIR BIS BIX BJC BJH BJI BJO BJP BJS BJU BJX BKB BKC BKD BKE BKG BKH BKI BKK BKL BKM BKQ BKW BLA BLB BLF BLG BLH BLI BLN BLR BLT BLV BMC BME BMG BMI BMP BMT BMV BMX BMY BNA BNE BNG BNK BNM BNO BNS BNU BOB BOC BOG BOI BOM BOS BOW BOX BPG BPH BPI BPL BPM BPS BPT BPX BQA BQB BQK BQL BQN BRA BRC BRD BRK BRL BRM BRO BRT BRW BRX BSB BSC BSD BSF BSJ BSO BTC BTI BTL BTM BTR BTT BTU BTV BUA BUC BUE BUF BUL BUN BUP BUR BUY BVB BVH BVI BVS BVY BWA BWB BWG BWH BWI BWQ BWT BWU BWW BXG BXK BXU BYC BYH BYI BYM BYN BYO BYP BYS BZA BZC BZD BZL BZN CAC CAE CAF CAH CAJ CAK CAN CAQ CAR CAU CAW CAZ CBB CBD CBE CBF CBJ CBL CBM CBO CBR CBV CCA CCB CCC CCH CCI CCJ CCL CCM CCP CCR CCS CCU CCV CCX CCY CCZ CDA CDB CDC CDE CDJ CDN CDP CDR CDS CDU CDV CDW CEB CEC CED CEF CEI CEM CEN CES CEU CEW CEZ CFB CFC CFD CFG CFO CFS CFV CGB CGD CGF CGH CGI CGM CGO CGP CGQ CGR CGX CGY CGZ CHA CHC CHF CHG CHH CHI CHM CHN CHO CHS CHT CHU CHX CIC CID CIF CIH CIJ CIK CIO CIU CIX CIZ CJA CJB CJC CJF CJJ CJM CJS CJU CKB CKG CKI CKS CKV CLD CLE CLL CLM CLN CLO CLP CLQ CLS CLT CLU CLV CLW CLZ CMA CMB CMD CME CMG CMH CMI CMJ CMP CMQ CMU CMW CMX CNB CNC CNF CNI CNJ CNM CNN CNO CNQ CNR CNS CNU CNW CNX CNY COC COD COE COF COG COH COJ COK CON COQ COR COS COT COU COX COZ CPB CPC CPD CPE CPO CPQ CPR CPV CPX CQA CQS CRC CRD CRE CRG CRI CRK CRM CRP CRQ CRW CSG CSM CSV CSX CSZ CTB CTC CTD CTG CTH CTL CTM CTN CTS CTU CTY CUA CUB CUC CUD CUE CUH CUL CUM CUN CUP CUQ CUT CUU CUZ CVC CVE CVG CVJ CVM CVN CVO CVQ CVS CWA CWB CWI CWJ CWT CWW CXA CXB CXH CXJ CXL CXO CXR CYF CYG CYI CYO CYP CYR CYS CYT CYU CYW CYZ CZA CZE CZF CZM CZS CZU CZX DAA DAB DAC DAD DAG DAL DAN DAT DAU DAV DAX DAY DBC DBD DBN DBO DBQ DCA DCN DCT DCU DCY DDC DDG DEC DED DEL DEN DET DFW DGE DGL DGO DGT DHI DHM DHN DHT DIB DIG DIK DIN DIQ DIU DKI DKK DKV DLC DLF DLG DLH DLI DLK DLS DLU DLY DLZ DMA DMD DMK DMN DMT DMU DNA DNH DNL DNN DNP DNQ DNV DOP DOU DOV DOY DPA DPL DPO DPS DQA DRA DRB DRE DRG DRI DRK DRN DRO DRT DRV DRW DSI DSM DSN DTA DTE DTI DTN DTU DTW DU9 DUC DUD DUG DUJ DUT DVL DVO DVT DWH DXR DYA DYG DYL DYS DZO EAA EAE EAT EAU EBG ECA ECG ECH ECI ECP EDD EDF EDR EDW EED EEK EEN EFD EFG EGE EGI EGV EGX EHL EHM EIL EJA EJN EKA EKI EKN EKO ELB ELC ELD ELH ELI ELM ELO ELP ELV ELY EMD EMK EMT ENA END ENH ENN ENO ENV ENW ENY EOH EOK EOR EOZ EPA EPR EQS ERI ERL ERM ERN ERV ESC ESD ESE ESF ESG ESM ESN ESR ETB ETR ETS EUF EUG EUQ EVV EVW EWB EWK EWN EWR EYP EYW EZE FAC FAF FAI FAJ FAR FAT FAV FAY FBA FBE FBG FBK FBR FCA FCM FCS FDO FDY FEN FET FFA FFO FFT FFU FGI FGU FHU FIK FIZ FKJ FKL FKS FLA FLB FLD FLG FLL FLN FLO FLP FLS FLV FMA FME FMH FMN FMY FNL FNR FNT FOC FOD FOE FOK FON FOR FOS FPO FPR FRB FRC FRD FRG FRI FRN FRS FRY FSD FSI FSM FST FTA FTE FTK FTW FTY FUG FUJ FUK FUL FUO FWA FWH FXE FYJ FYN FYU FYV GAD GAH GAI GAJ GAL GAM GAN GAO GAU GAY GBD GBG GBZ GCC GCK GCN GDC GDL GDO GDV GDW GEA GED GEG GEL GER GES GET GEX GFF GFK GFL GFN GGE GGG GGS GGT GGW GHB GHC GHU GIC GIF GIG GIR GIS GIU GJA GJM GJT GKA GKK GKL GKN GLD GLF GLH GLI GLR GLS GLT GLV GLW GMP GMQ GMR GMU GMV GNI GNM GNR GNT GNV GOI GON GOO GOP GOQ GOV GPB GPI GPL GPN GPO GPS GPT GPZ GQQ GRB GRF GRI GRK GRM GRP GRR GRU GSB GSJ GSO GSP GST GTE GTF GTN GTR GUA GUB GUC GUF GUH GUI GUJ GUL GUP GUQ GUR GUS GUX GUY GUZ GVL GVR GVT GWL GWO GXH GXQ GXY GYA GYE GYL GYM GYN GYR GYS GYU GYY HAC HAF HAK HAN HAO HAQ HAR HAV HBA HBG HBR HBX HCJ HCN HCQ HCR HCW HDE HDG HDH HDI HDN HDY HEK HET HEX HFD HFE HGD HGE HGH HGN HGR HGU HHE HHH HHI HHP HHQ HHR HHZ HIA HIB HID HIF HII HIJ HIM HIN HIO HIW HJJ HJR HKD HKG HKK HKN HKT HKY HLD HLG HLH HLI HLN HLR HLT HLZ HMG HMI HMN HMO HMY HNA HND HNH HNL HNM HNS HNY HOB HOE HOG HOI HOK HOM HON HOP HOS HOT HOU HPB HPG HPH HPN HQM HRB HRI HRL HRO HSG HSH HSL HSM HSN HSS HST HSV HSZ HTI HTL HTN HTR HTS HTT HTU HTV HUA HUF HUH HUI HUL HUN HUO HUS HUT HUU HUW HUX HUZ HVB HVD HVN HVR HVS HWD HWO HXD HXX HYA HYD HYG HYN HYR HYS HZG HZH HZL HZP IAB IAD IAG IAH IAN IAO IBB IBE IBP IBR ICC ICI ICN ICT IDA IDP IDR IEJ IFL IFU IGA IGB IGG IGR IGU IKB IKI IKK IKO ILF ILG ILI ILM ILN ILO ILP ILQ IMF IMK IMM IMP IMT IND ING INK INL INS INT INW IOS IOW IPA IPC IPH IPI IPL IPN IPT IQM IQN IQQ IQT IRB IRC IRD IRG IRJ IRK IRZ ISA ISG ISJ ISK ISM ISN ISO ISP ISW ITA ITB ITH ITM ITO ITP ITR IVC IVR IWJ IWK IWO IWS IXA IXB IXC IXD IXE IXG IXH IXI IXJ IXK IXL IXM IXP IXR IXS IXT IXU IXV IXW IXY IXZ IYK IZA IZO IZT JAB JAC JAD JAE JAF JAI JAL JAN JAP JAS JAU JAX JBQ JBR JCB JCI JCK JCR JCT JDF JDG JDH JDO JDZ JEF JFK JGA JGD JGN JGS JHB JHG JHM JHQ JHW JIA JIC JIQ JIU JJG JJI JJN JKR JLN JLR JMJ JMO JMS JMU JNG JNI JNU JNZ JOI JOJ JOL JOT JPA JPR JQE JRA JRB JRF JRH JRN JSA JSJ JSM JSR JST JTC JUA JUH JUJ JUL JUM JUZ JVL JXA JXN JZH KAG KAL KAT KAX KBR KBV KBZ KCA KCH KCS KCT KCZ KDM KDO KDT KDV KEP KES KEW KFE KFG KFP KGC KGI KGK KGT KGW KGY KHG KHH KHN KHZ KIF KIJ KIN KIX KJH KJI KJP KKA KKC KKE KKH KKJ KKR KKX KLG KLH KLN KLO KLS KLW KMA KMG KMI KMJ KMO KMQ KNA KNH KNQ KNS KNU KNW KNX KOA KOC KOJ KOP KOS KOT KOW KPC KPN KPO KPS KPV KQA KQH KRA KRB KRI KRL KRY KSM KTA KTD KTE KTF KTI KTM KTN KTP KTR KTS KTU KUA KUD KUG KUH KUK KUM KUU KUV KVC KVG KVL KWE KWJ KWK KWL KWM KWN KWT KXF KYD KYI KYK KYU KZC KZF LAA LAE LAF LAJ LAK LAL LAM LAN LAO LAP LAR LAS LAW LAX LAZ LBB LBE LBF LBL LBR LBS LBT LBU LBX LCE LCH LCK LCL LCQ LCX LDB LDH LDJ LDM LDN LDS LDU LEA LEB LEC LEE LEL LER LET LEV LEW LEX LFI LFK LFQ LFR LFT LGA LGB LGC LGD LGH LGI LGK LGL LGP LGS LGU LHG LHK LHS LHV LHW LIF LIH LIM LIO LIP LIR LIT LIY LJG LJN LKB LKH LKO LKP LKV LLB LLF LLV LLY LMA LMM LMN LMT LNA LNB LNE LNJ LNK LNL LNN LNO LNR LNS LNY LOD LOE LOH LOL LOT LOU LOV LOZ LPB LPC LPD LPF LPG LPM LPQ LPS LPT LQM LRD LRE LRF LRM LRU LRV LSC LSE LSF LSL LSP LSQ LST LSV LSY LTI LTO LTS LTX LUA LUC LUF LUH LUK LUM LUP LUQ LUR LVK LVM LVO LVS LWB LWC LWM LWS LWT LWY LXA LXG LXN LYA LYG LYH LYI LYU LZC LZH LZN LZO LZR LZU LZY MAA MAB MAE MAF MAG MAM MAO MAQ MAR MAS MAU MAY MAZ MBE MBG MBH MBJ MBL MBO MBS MBT MBW MBZ MCB MCC MCE MCF MCG MCH MCI MCJ MCK MCL MCN MCO MCP MCS MCV MCW MCY MCZ MDE MDG MDH MDQ MDT MDU MDW MDZ MEA MEB MEC MEE MEI MEL MEM MEO MER MEU MEX MEY MFD MFE MFI MFJ MFK MFM MFN MFR MGA MGB MGC MGE MGF MGJ MGM MGN MGT MGW MGY MHC MHE MHH MHK MHR MHT MHU MHV MIA MIB MID MIE MIG MII MIM MIS MIV MJK MKC MKE MKG MKK MKL MKM MKP MKR MKY MKZ MLB MLC MLE MLI MLL MLM MLS MLU MLY MLZ MMB MMD MMG MMH MMI MMJ MMT MMU MMY MNF MNG MNL MNM MNX MNZ MOA MOB MOC MOD MON MOO MOT MOU MOV MOZ MPH MPK MPO MPV MQH MQL MQT MQU MQY MRB MRD MRF MRG MRI MRK MRN MRO MRQ MRR MRY MRZ MSA MSC MSJ MSL MSN MSO MSP MSS MSY MTC MTG MTH MTJ MTL MTM MTN MTP MTR MTT MTV MTY MUE MUI MUN MUO MUR MUS MVD MVF MVL MVP MVS MVT MVW MVY MWA MWC MWF MWH MWL MWX MXF MXH MXI MXL MXS MXV MXZ MYA MYC MYE MYG MYI MYJ MYL MYQ MYR MYU MYV MYY MZG MZJ MZL MZO MZP MZT MZU MZV NAA NAC NAG NAK NAN NAO NAS NAT NAU NAW NAY NBG NBS NBW NCG NCJ NCN NCO NCR NDC NDG NDN NEC NEG NEL NEU NEW NFL NGA NGB NGF NGI NGO NGQ NGS NGU NGX NGZ NHA NHK NHV NHZ NIB NIP NIS NIU NJA NJK NKB NKG NKM NKX NLC NLD NLF NLG NLH NLT NMB NMC NME NNG NNL NNT NNY NOA NOB NOG NOT NOU NPA NPE NPL NPR NQA NQI NQN NQU NQX NRA NRB NRR NRT NSE NSN NSO NST NTD NTL NTN NTQ NTR NTU NUI NUK NUL NUQ NUS NUW NVA NVP NVT NXX NYC NZC NZH NZJ NZL NZY OAG OAJ OAK OAL OAM OAR OAX OBE OBO OBU OCA OCC OCF OCJ OCM OCN OCV OCW ODN ODY OEL OES OFF OFK OGB OGD OGG OGN OGS OHA OHE OIA OIM OIR OIT OJC OKA OKC OKD OKE OKI OKJ OKK OKM OKO OKR OKY OLC OLF OLJ OLM OLP OLS OLV OMA OMC OME ONG ONJ ONO ONP ONS ONT ONX OOK OOL OOM OPF OPS OPU ORA ORD ORF ORH ORL ORT ORU ORV ORX OSA OSC OSH OSN OSU OTH OTK OTM OTR OTU OTZ OVR OWB OWD OXC OXR OYA OYK OYO OZA OZC OZR PAB PAC PAE PAG PAH PAL PAM PAN PAO PAQ PAT PAV PAZ PBC PBD PBF PBG PBI PBJ PBL PBO PBP PBQ PBR PCD PCL PCN PCQ PCR PCS PDA PDK PDP PDS PDT PDU PDX PEA PEH PEI PEK PEM PEN PEQ PER PET PEU PFB PFN PGA PGD PGH PGV PGZ PHA PHB PHD PHE PHF PHK PHL PHN PHS PHX PHY PIA PIB PID PIE PIF PIH PIL PIM PIN PIO PIP PIR PIT PIU PIW PIZ PJC PJM PKA PKB PKE PKG PKP PKR PKT PKX PKZ PLD PLL PLN PLO PLP PLU PMB PMC PMD PMG PMH PMK PML PMQ PMR PMV PMW PMY PMZ PNB PNC PNE PNH PNP PNQ PNS PNT PNY PNZ POA POB POC POE POF POI POJ POM POO POP POT POU PPA PPB PPC PPE PPF PPI PPL PPM PPN PPP PPQ PPS PPT PPY PQC PQI PQM PQQ PRA PRB PRC PRH PRQ PRX PRZ PSC PSE PSG PSM PSO PSP PSS PSX PSZ PTA PTB PTF PTH PTJ PTK PTM PTT PTU PTX PTY PTZ PUB PUC PUD PUE PUG PUJ PUK PUQ PUR PUS PUT PUU PUW PUZ PVA PVC PVD PVG PVH PVL PVO PVR PVU PWA PWK PWM PWT PWY PXH PXM PXR PXU PYB PYH PYM PYY PZA PZI PZO PZS QBC QCJ QGU QHP QIG QNV QPD QPG QPS QRC QRM QRO QRR QSC QSN QSZ RAB RAC RAJ RAL RAM RAO RAP RBB RBD RBE RBK RBL RBQ RBR RBY RCA RCH RCL RCM RCQ RCU RCY RDB RDC RDD RDG RDM RDN RDP RDR RDS RDU REA REC REL REP RER RES REX REY REZ RFD RFP RFS RGA RGI RGL RHD RHI RHP RHT RHV RIA RIB RIC RIH RIJ RIL RIO RIS RIV RIW RIZ RJA RJB RJH RKD RKH RKP RKS RKZ RLK RMA RME RMG RMK RML RMQ RMT RMY RND RNI RNJ RNO RNT RNZ ROA ROC ROI ROK ROO ROS ROT ROW RPB RPM RPR RRK RRR RSA RSD RSH RSL RST RSU RSW RTA RTB RTC RTN RTS RUG RUI RUK RUM RUR RUT RUV RVD RVE RVS RVT RVV RVY RWF RWI RWL RXS RZA RZP SAA SAC SAD SAF SAG SAL SAN SAO SAP SAQ SAT SAV SBA SBB SBD SBL SBM SBN SBP SBR SBS SBW SBY SCC SCE SCF SCH SCI SCK SCL SCM SCU SCY SDE SDF SDJ SDK SDM SDP SDQ SDS SDU SDX SDY SEA SEE SEF SEL SEM SEP SFB SFD SFE SFF SFH SFK SFN SFO SFS SFZ SGF SGH SGN SGO SGR SGU SGV SGY SGZ SHA SHB SHD SHE SHG SHH SHI SHL SHM SHN SHP SHR SHT SHV SHX SIA SIF SIG SIK SIN SIO SIT SIU SJC SJD SJE SJI SJK SJL SJO SJP SJT SJU SJW SKA SKF SKH SKK SKY SLA SLC SLE SLH SLJ SLK SLN SLP SLQ SLV SLW SLZ SMD SME SMF SMK SML SMN SMO SMR SMT SMX SNA SNB SNC SNF SNJ SNO SNP SNS SNU SNV SNY SNZ SOD SOM SON SOP SOV SOW SPA SPD SPF SPG SPI SPK SPS SPW SQA SQD SQH SQJ SQL SQX SRA SRE SRJ SRN SRQ SRZ SSA SSC SSE SSF SSI SSN SSR SST SSZ STB STC STD STE STG STI STJ STK STL STM STP STS STV STY STZ SUA SUG SUN SUR SUS SUU SUV SUX SVA SVH SVI SVN SVU SVW SVZ SWA SWC SWD SWF SWH SWJ SWO SWU SXE SXJ SXO SXQ SXR SXV SXX SYA SYD SYH SYM SYO SYP SYQ SYR SYU SYX SZJ SZL SZS SZT SZV SZX TAC TAE TAG TAH TAK TAM TAO TAP TBB TBG TBH TBI TBN TBP TBR TBT TCA TCB TCC TCG TCL TCM TCN TCO TCQ TCS TCZ TDD TDG TDL TDR TDS TDX TEA TEB TEC TEF TEI TEM TEN TEU TEX TEZ TFF TFL TGA TGG TGH TGI TGJ TGN TGO TGQ TGU TGZ THE THG THQ THS TIH TIJ TIK TIR TIU TIW TIX TIZ TJA TJH TJI TJL TJV TKA TKF TKH TKJ TKN TKP TKS TKT TKV TKX TLA TLC TLH TLJ TLQ TLU TLX TMA TMB TME TMF TMG TMI TMO TMT TMU TMW TNA TNC TND TNE TNH TNI TNN TNT TNW TNX TOA TOC TOD TOG TOH TOI TOL TOO TOP TOQ TOU TOW TOY TPA TPC TPE TPF TPH TPJ TPL TPN TPP TPQ TQS TRA TRC TRG TRI TRM TRO TRQ TRR TRU TRV TRZ TSA TSJ TSL TSM TSN TST TSV TTC TTD TTG TTI TTJ TTL TTN TTQ TTT TUA TUB TUC TUG TUL TUM TUO TUP TUR TUS TUV TVC TVF TVI TVL TVU TWB TWF TWT TWU TWZ TXF TXG TXK TXN TYB TYL TYM TYN TYO TYR TYS TZR UAH UAP UAQ UBA UBB UBJ UBP UBT UCB UDD UDI UDR UEO UGA UGN UIB UIH UII UIN UIO UKB UKI UKT ULA ULB ULG ULN ULO ULP ULQ ULZ UMR UMU UNA UNG UNK UNN UOS UOX UPB UPL UPN UPP URC URG URT USA USH USM USN USS UST USU UTH UTM UTO UTP UUK UUN UVA UVE UYN UYU UZU VAD VAG VAI VAK VAL VAM VBG VBV VCA VCD VCL VCP VCR VCS VCT VCV VDC VDH VDI VDM VDP VDR VDY VDZ VEE VEL VER VGA VGT VGZ VHZ VIG VII VIS VIX VKG VLD VLG VLI VLM VLN VLP VLR VLS VLV VME VMU VNA VNC VNS VNY VOK VPS VPZ VQQ VQS VRA VRB VRC VRO VSA VTE VTN VTU VTZ VUP VVC VVI VYS WAA WAG WAL WAS WBM WBQ WBU WBW WCH WDR WDS WEF WEH WEI WFK WGA WGE WGN WGT WHK WHP WHU WIK WIN WIO WIR WJF WJU WKA WKB WKJ WKK WKL WKR WLD WLG WLH WLK WMB WMC WME WMH WMO WMT WNA WNN WNP WNR WNZ WOL WOT WPC WPR WPU WRB WRE WRG WRI WRL WRZ WSD WSN WSP WST WSY WSZ WTB WTK WTZ WUA WUH WUN WUS WUT WUX WUZ WVI WWA WWD WWK WWR WWY WXN WYA WYN WYS XAP XBE XEN XFN XGR XIC XIL XIY XKH XKS XLB XMC XMH XMN XMS XMY XNA XNN XPK XPL XPP XQP XRH XRR XSD XSI XSP XTG XTL XTO XUZ YAA YAB YAC YAG YAH YAI YAK YAL YAM YAS YAT YAX YAY YAZ YBA YBB YBC YBE YBG YBI YBK YBL YBO YBP YBR YBS YBT YBV YBW YBX YBY YCB YCC YCD YCE YCG YCH YCK YCL YCM YCN YCO YCQ YCR YCS YCT YCU YCW YCY YDA YDB YDF YDG YDL YDN YDO YDP YDQ YDT YEC YEG YEK YEL YEM YEN YER YET YEU YEV YEY YFA YFB YFC YFE YFH YFJ YFO YFR YFS YFX YGB YGG YGH YGJ YGK YGL YGM YGO YGP YGQ YGR YGT YGV YGW YGX YGZ YHA YHB YHD YHE YHF YHI YHK YHM YHN YHO YHP YHR YHT YHU YHY YHZ YIB YIC YIE YIF YIH YIK YIN YIO YIP YIV YIW YJF YJN YJP YJT YKA YKF YKG YKH YKJ YKL YKM YKN YKQ YKU YKX YKY YKZ YLC YLD YLE YLH YLJ YLK YLL YLR YLT YLW YLY YMA YME YMG YMH YMJ YML YMM YMN YMO YMQ YMS YMT YMW YMX YNA YNC YND YNE YNG YNJ YNL YNM YNO YNP YNS YNT YNY YNZ YOA YOC YOD YOG YOH YOJ YOO YOP YOS YOW YPA YPC YPD YPE YPG YPH YPJ YPL YPM YPN YPO YPQ YPR YPS YPW YPX YPY YQA YQB YQC YQD YQF YQG YQH YQI YQK YQL YQM YQN YQQ YQR YQS YQT YQU YQV YQW YQX YQY YQZ YRA YRB YRF YRG YRI YRJ YRL YRM YRO YRQ YRS YRT YRV YSB YSC YSD YSE YSF YSG YSH YSJ YSK YSL YSM YSN YSO YSP YSQ YSR YST YSU YSY YTA YTD YTE YTF YTH YTL YTM YTO YTQ YTR YTS YTY YTZ YUA YUB YUD YUE YUL YUM YUS YUT YUX YUY YVB YVC YVE YVG YVM YVO YVP YVQ YVR YVT YVV YVZ YWA YWB YWG YWH YWJ YWK YWL YWM YWP YWS YWY YXC YXD YXE YXH YXJ YXK YXL YXN YXP YXQ YXR YXS YXT YXU YXX YXY YXZ YYB YYC YYD YYE YYF YYG YYH YYJ YYL YYN YYQ YYR YYT YYU YYW YYY YYZ YZD YZE YZF YZG YZH YZP YZR YZS YZT YZU YZV YZW YZX YZY YZZ ZAC ZAL ZAM ZAT ZBF ZBM ZBO ZBY ZCL ZCO ZEM ZER ZFA ZFD ZFM ZFN ZGF ZGI ZGR ZGS ZGU ZHA ZHY ZIC ZIH ZJG ZJN ZKE ZKG ZLO ZLT ZMH ZMM ZMT ZNA ZNE ZOS ZPB ZPC ZPH ZQN ZQZ ZRJ ZSA ZSJ ZST ZSW ZTA ZTB ZTM ZUC ZUH ZUM ZVK ZWL ZYI ZYL ZZV').split(' '));
  let FEE_NATIONAL = 300;
  let FEE_INTERNATIONAL = 1000;
  let FEE_EXCHANGE = 500;   // cas ACD : frais d'exchange
  let FEE_ACD = 500;        // cas ACD : frais ACD
  let ACD_RATE = 283;       // DA payés par le client pour 1 € d'ACD
  let ACD_OFFICIAL = 147;   // DA pour 1 € utilisé pour convertir le total & call en euros (à calibrer)
  let ACD_MIN_TOTAL = 200;  // en dessous de ce total & call, pas de conversion ACD : format sans ACD
  let TND_RATE = 83;
  let TND_RATE_GOURAYA = 80.5;
  let TND_FARE_PCT = 0.05, TND_FARE_PCT_GOURAYA = 0.03;        // TND -> DZD (*83) : pas d'ACD en dinar tunisien
  let ACD_STEP = 5;         // euros arrondis au multiple de 5 € supérieur (minimum 5 €)

  const RE_RP = /^\s*RP\/\S+/;
  const RE_PAX = /^\s*\d+\.[A-Z][^\/]*\/\S+/;
  const RE_SEG = /^\s*\d+\s+[A-Z0-9]{2}\s*\d{1,4}\s+[A-Z]\s+\*?\d{2}[A-Z]{3}\*?/;
  const RE_SEG_DATE = /^(\s*\d+\s+[A-Z0-9]{2}\s*\d{1,4}\s+[A-Z]\s+)(\*?\d{2}[A-Z]{3}\*?)(.*)$/;
  const RE_ROUTE = /\*?\d{2}[A-Z]{3}\*?\s+\d?\s*([A-Z]{3})([A-Z]{3})\s+[A-Z]{2}\d/;
  const LBL_ADDCOLL = 'TOTAL\\s+ADD\\S*\\s+COLL\\S*';

  const norm = (s) => String(s == null ? '' : s).replace(/ /g, ' ').replace(/\t/g, ' ');

  function toNum(s) {
    let t = String(s).trim();
    if (/-$/.test(t)) t = '-' + t.replace(/-$/, '');
    if (t.includes('.') && t.includes(',')) t = t.replace(/,/g, '');
    else if (t.includes(',')) t = /,\d{3}$/.test(t) ? t.replace(/,/g, '') : t.replace(',', '.');
    const n = parseFloat(t);
    return isNaN(n) ? null : n;
  }

  function lastNum(text, label) {
    const re = new RegExp(label + '\\s+([A-Z]{3})\\s+(-?[\\d.,]+-?)', 'gi');
    let m, last = null;
    while ((m = re.exec(text))) {
      const v = toNum(m[2]);
      if (v !== null) last = { cur: m[1].toUpperCase(), val: v };
    }
    return last;
  }

  function fmt(n) {
    if (n === null || n === undefined) return '-';
    return Number.isInteger(n) ? String(n) : n.toFixed(2);
  }
  function group(n) {
    return fmt(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  /* ---------- prix : le total = TOTAL ADD COLL (jamais pénalité + différence) ---------- */
  function parsePricing(raw) {
    const text = norm(raw);
    const add = lastNum(text, LBL_ADDCOLL);
    const grand = lastNum(text, 'GRAND TOTAL');
    const diff = lastNum(text, 'TICKET DIFFERENCE');
    const pen = lastNum(text, 'PENALTY');
    const main = add || grand;
    if (!main) return null;
    return {
      cur: main.cur,
      total: main.val,
      totalLabel: add ? 'TOTAL ADD COLL' : 'GRAND TOTAL',
      diff: diff ? diff.val : null,
      pen: pen ? pen.val : null,
    };
  }

  function hasPricing(raw) {
    const t = norm(raw);
    return new RegExp(LBL_ADDCOLL + '\\s+[A-Z]{3}\\s+-?[\\d.,]+', 'i').test(t) ||
      /GRAND TOTAL\s+[A-Z]{3}\s+-?[\d.,]+/i.test(t);
  }

  function hasPnr(raw) {
    return norm(raw).split(/\r?\n/).some((l) => RE_RP.test(l) || RE_SEG.test(l));
  }

  /* ---------- commande tapée : FXQ, FXO, FXQ/S3, FXO/S2-3 ... ---------- */
  function findCmd(raw) {
    const lines = norm(raw).split(/\r?\n/);
    for (let i = lines.length - 1; i >= 0; i--) {
      const m = lines[i].match(/^\s*>?\s*(FX[QO]\S*)\s*$/i);
      if (m) return m[1].toUpperCase();
    }
    return null;
  }

  function parseSegSel(cmd) {
    const m = /\/S([\d,\-]+)/i.exec(cmd || '');
    if (!m) return null;
    const out = [];
    m[1].split(',').forEach((p) => {
      const r = p.split('-').map(Number);
      if (r.length === 2 && r[0] && r[1] && r[1] >= r[0]) for (let i = r[0]; i <= r[1]; i++) out.push(i);
      else if (r[0]) out.push(r[0]);
    });
    return out.length ? out : null;
  }

  /* ---------- tableau affiché juste après FXQ / FXO ----------
       AL FLGT  BK   DATE  TIME  FARE BASIS ...
   ALG
   MZW AH  6276 Y    13DEC ...
   TLM      S U R F A C E
   ALG AH  6119 Y    14DEC ...
     -> la 1re ville = départ du repricing ; toutes les villes = itinéraire repricé */
  function parseTable(raw) {
    const lines = norm(raw).split(/\r?\n/);
    for (let i = lines.length - 1; i >= 0; i--) {
      const m = lines[i].match(/^\s*#CITIES\s+([A-Z ]+?)\s*$/);
      if (m) {
        const fl = [];
        lines.forEach((x) => {
          const f = x.match(/^\s*#FLTS\s+(.+?)\s*$/);
          if (f) f[1].split(/\s+/).forEach((k) => { const q = k.split('-'); if (q.length === 3) fl.push({ al: q[0], no: q[1], date: q[2] }); });
        });
        return { codes: m[1].split(/\s+/), flights: fl };
      }
    }
    let h = -1;
    lines.forEach((l, i) => { if (/\bFLGT\b/.test(l) && /FARE\s+BASIS/.test(l)) h = i; });
    if (h < 0) return null;
    const codes = [], flights = [];
    const re = /^\s*([A-Z]{3})(?:\s*$|\s+(?:[A-Z0-9]{2}\s+\d{1,4}\s+[A-Z]\s+\d{2}[A-Z]{3}|S\s*U\s*R\s*F\s*A\s*C\s*E|ARNK))/;
    for (let i = h + 1; i < lines.length; i++) {
      const l = lines[i];
      if (!l.trim()) { if (codes.length) break; continue; }
      const m = l.match(re);
      if (!m) { if (codes.length) break; continue; }
      codes.push(m[1]);
      const f = l.match(/^\s*[A-Z]{3}\s+([A-Z0-9]{2})\s+(\d{1,4})\s+[A-Z]\s+(\d{2}[A-Z]{3})/);
      if (f) flights.push({ al: f[1], no: f[2], date: f[3] });
    }
    return codes.length ? { codes, flights } : null;
  }

  /* ---------- PNR : RP + passagers + segments ---------- */
  function extractPnr(raw) {
    const lines = norm(raw).split(/\r?\n/);
    let start = -1;
    lines.forEach((l, i) => { if (RE_RP.test(l)) start = i; });
    const body = [], names = [], segs = [];
    let pax = 0;
    for (let i = start + 1; i < lines.length; i++) {
      const l = lines[i].replace(/\s+$/, '');
      if (RE_PAX.test(l)) {
        body.push(l);
        pax += (l.match(/(?:^|\s)\d{1,2}\.[A-Z]/g) || []).length;
        const re = /\d+\.([^()]+?)\((?:ADT|CHD|INF|[A-Z]{3})\)/g;
        let m, any = false;
        while ((m = re.exec(l))) { names.push(m[1].trim()); any = true; }
        if (!any) { const f = l.match(/\d+\.(\S+\/\S+)/); if (f) names.push(f[1]); }
      } else if (RE_SEG.test(l)) {
        body.push(l);
        const num = parseInt(l.match(/^\s*(\d+)/)[1], 10);
        const r = l.match(RE_ROUTE);
        const id = l.match(/^\s*\d+\s+([A-Z0-9]{2})\s*(\d{1,4})\s+[A-Z]\s+\*?(\d{2}[A-Z]{3})/);
        segs.push({ num, dep: r ? r[1] : null, arr: r ? r[2] : null, line: l,
          al: id ? id[1] : null, no: id ? id[2] : null, date: id ? id[3] : null });
      }
    }
    if (!body.length) return null;
    return { rp: start >= 0 ? lines[start].trim() : null, body, names, segs, pax };
  }

  function routeOf(segs) {
    const out = [];
    segs.forEach((s) => {
      if (!s.dep || !s.arr) return;
      if (!out.length || out[out.length - 1] !== s.dep) out.push(s.dep);
      out.push(s.arr);
    });
    return out;
  }

  function pricingSig(raw) {
    const t = norm(raw);
    const count = (t.match(new RegExp(LBL_ADDCOLL + '\\s+[A-Z]{3}\\s+-?[\\d.,]+|GRAND TOTAL\\s+[A-Z]{3}\\s+-?[\\d.,]+', 'gi')) || []).length;
    const p = parsePricing(t);
    return { count, sig: p ? [p.diff, p.pen, p.total].join('|') : '' };
  }

  function condense(raw, cmd, codes, fallbackPnr) {
    const p = parsePricing(raw);
    if (!p) return '';
    const pnr = extractPnr(raw) || fallbackPnr;
    let out = '';
    if (pnr) out += (pnr.rp ? pnr.rp + '\n' : '') + pnr.body.join('\n') + '\n';
    const c = cmd || findCmd(raw);
    if (c) out += c + '\n';
    const t = codes && codes.length ? codes : (parseTable(raw) || {}).codes;
    if (t && t.length) out += '#CITIES ' + t.join(' ') + '\n';
    const tb = parseTable(raw);
    const fl = tb && tb.flights ? tb.flights : [];
    if (fl.length) out += '#FLTS ' + fl.map((f) => `${f.al}-${f.no}-${f.date}`).join(' ') + '\n';
    out += ` TICKET DIFFERENCE   ${p.cur}  ${fmt(p.diff)}\n PENALTY   ${p.cur}  ${fmt(p.pen)}\n GRAND TOTAL   ${p.cur}  ${fmt(p.total)}\n TOTAL ADD COLL   ${p.cur}  ${fmt(p.total)}\n`;
    return out;
  }

  /* ---------- construction du message ---------- */
  const T = (t, b) => ({ t, b: !!b });
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const spaced = (s) => esc(s).replace(/ {2,}/g, (m) => '&nbsp;'.repeat(m.length)).replace(/^ /, '&nbsp;');

  function acdEuro(totalDza, official, step) {
    if (!(totalDza > 0)) return 0;
    return Math.max(step, Math.ceil(totalDza / official / step) * step);
  }

  /* opts : { acd: true|false|null, fee: 300|1000|null, cmd, table:[codes], rate, step }
     Le contexte décide :
       ACD      <=> la 1re ville du repricing est hors Algérie
       Frais    <=> 1000 si une ville hors Algérie, sinon 300 */
  const notFlown = (body) => body.filter((l) => !(RE_SEG.test(l) && /\bFLWN\b/.test(l)));

  function build(raw, opts, fallbackPnr) {
    opts = opts || {};
    let pricing = opts.pricing || parsePricing(raw);
    if (!pricing) return { ok: false, reason: 'no-pricing' };
    const tnd = pricing.cur === 'TND';
    if (tnd) {
      const tr = opts.gouraya ? TND_RATE_GOURAYA : TND_RATE;
      const cv = (v) => (v == null ? v : Math.round(v * tr));
      pricing = Object.assign({}, pricing, { cur: 'DZD', total: cv(pricing.total), diff: cv(pricing.diff), pen: cv(pricing.pen), tnd: true });
    }

    let pnr = extractPnr(raw);
    let pnrFrom = 'texte';
    if (!pnr && fallbackPnr) { pnr = fallbackPnr; pnrFrom = 'mémoire'; }

    const cmd = opts.cmd || findCmd(raw);
    const tbl = parseTable(raw);
    let codes = tbl ? tbl.codes : (opts.table && opts.table.length ? opts.table : null);
    const flights = tbl && tbl.flights && tbl.flights.length ? tbl.flights : (opts.flights || []);
    if (!codes) {
      const sel = parseSegSel(cmd);
      const all = pnr ? pnr.segs : [];
      codes = routeOf(sel ? all.filter((s) => sel.includes(s.num)) : all);
    }
    const intl = codes.length ? codes.some((c) => !DOMESTIC.has(c)) : true;
    const autoAcd = !tnd && codes.length > 0 && !DOMESTIC.has(codes[0]) && pricing.total >= ACD_MIN_TOTAL;
    const acd = opts.acd != null ? !!opts.acd : autoAcd;

    const rate = Number(opts.rate) > 0 ? Number(opts.rate) : ACD_RATE;
    const official = Number(opts.official) > 0 ? Number(opts.official) : ACD_OFFICIAL;
    const step = Number(opts.step) > 0 ? Number(opts.step) : ACD_STEP;
    const cur = pricing.cur;
    const total = pricing.total;
    const en = opts.lang === 'en';
    const diffShown = pricing.diff == null ? pricing.diff : Math.max(0, pricing.diff);

    // segments repricés = ceux du tableau FXQ (compagnie + n° de vol + date), sinon ceux de /S
    let pricedSegs = [];
    if (pnr) {
      if (flights.length) {
        pricedSegs = pnr.segs.filter((sg) => flights.some((f) => f.al === sg.al && parseInt(f.no, 10) === parseInt(sg.no, 10) && f.date === sg.date));
      }
      if (!pricedSegs.length) {
        const sel = parseSegSel(cmd);
        if (sel) pricedSegs = pnr.segs.filter((sg) => sel.includes(sg.num));
      }
    }

    let fee, billet, euro = 0, acdDzd = 0, svc = 0, acdFee = 0, agt = 0;
    if (acd) {
      euro = acdEuro(total, official, step);
      acdDzd = Math.round(euro * rate);
      svc = opts.acdMode === 'emission' ? 0 : FEE_EXCHANGE;   // Exchange : frais d'échange ; Émission : seulement les frais ACD
      acdFee = FEE_ACD;
      agt = opts.fee != null ? Number(opts.fee) : 0;           // frais agence AGT : ajoutés APRÈS la conversion ACD
      fee = svc + acdFee + agt;
      billet = acdDzd + fee;
    } else {
      fee = opts.fee != null ? Number(opts.fee) : (intl ? FEE_INTERNATIONAL : FEE_NATIONAL);
      billet = total + fee;
    }

    let lines;
    if (acd) {
      const eq = '='.repeat(26);
      lines = [
        [T(en ? 'Hello,' : 'Bonjour,')], [T('')],
        [T(en ? 'Please find below the quote details, per passenger:' : 'Veuillez trouver ci-dessous le détail du devis, par passager :')], [T('')],
        [T(en ? `* ACD fee: ${group(acdFee)} ${cur}` : `* Frais ACD : ${group(acdFee)} ${cur}`)],
        [T('* Total : '), T(`${group(billet)} ${cur}`, true), T(en ? ' (ACD fee included)' : ' (Frais ACD inclus)')],
        [T('')], [T(eq)], [T('')],
        [T(en ? 'Conditions:' : 'Conditions :')],
        [T(en ? '* ACD fees are non-refundable.' : '* Les frais ACD ne sont pas remboursables.')],
        [T(en ? '* A passport scan is required to confirm the booking.' : '* Le scan du passeport est obligatoire pour confirmer la réservation.')],
        [T('')], [T(eq)], [T('')],
      ];
      pricedSegs.forEach((sg) => {
        const l = sg.line.replace(/^\s*\d+\s+/, '');
        const m = l.match(/^([A-Z0-9]{2}\s*\d{1,4}\s+[A-Z]\s+)(\*?\d{2}[A-Z]{3}\*?)(.*)$/);
        lines.push(m ? [T(m[1]), T(m[2], true), T(m[3])] : [T(l)]);
      });
    } else {
      lines = [[T(en ? 'Hello,' : 'Bonjour,')], [T('')], [T(en ? 'Per passenger' : 'Par passager')], [T('')]];
      lines.push([
        T(en ? `Total              :    ${group(total)} ${cur}  + service fee   :  ${group(fee)}  ${cur} Ticket =  `
             : `Le totale              :    ${group(total)} ${cur}  + frais de service   :  ${group(fee)}  ${cur} Billet =  `),
        T(`${group(billet)} ${cur}`, true),
      ]);
      lines.push(
        [T('')],
        [T(en ? `Penalty          :    ${group(pricing.pen)}  ${cur}` : `La pénalité          :    ${group(pricing.pen)}  ${cur}`)],
        [T('')],
        [T(en ? `Fare difference   :     ${group(diffShown)} ${cur}` : `sur classement   :     ${group(diffShown)} ${cur}`)],
        [T('')],
        [T(SEP)],
        [T('')],
      );
      if (pnr) {
        if (pnr.rp) lines.push([T(pnr.rp)]);
        notFlown(pnr.body).forEach((l) => {
          const m = l.match(RE_SEG_DATE);
          lines.push(m ? [T(m[1]), T(m[2], true), T(m[3])] : [T(l)]);
        });
        lines.push([T('')], [T(SEP)]);
      }
      // un seul passager : pas de demande de précision
      if (!pnr || Math.max(pnr.pax || 0, pnr.names.length) !== 1) {
        lines.push([T('')], [T(en ? 'Please let us know which passengers are concerned by this change .'
          : 'Nous vous remercions de bien vouloir nous indiquer les passagers concernés par ce changement .')]);
      }
    }

    const plain = lines.map((l) => l.map((x) => x.t).join('')).join('\n');
    const html =
      `<div style="font-family:Consolas,'Courier New',monospace;font-size:13px;line-height:1.45">` +
      lines.map((l) => l.map((x) => (x.b ? `<b>${spaced(x.t)}</b>` : spaced(x.t))).join('')).join('<br>') +
      `</div>`;

    return {
      ok: true, plain, html, lines, pricing, billet, fee, tnd,
      acd, autoAcd, intl, euro, acdDzd, svc, acdFee, agt, acdMode: opts.acdMode === 'emission' ? 'emission' : 'exchange', rate, official, pricedSegs,
      cmd, route: codes,
      names: pnr ? pnr.names : [],
      hasPnr: !!pnr, pnrFrom,
    };
  }

  /* =====================================================================
     Autres messages : tarif + bagages (écran tarif) et changements d'horaires (PNR UN / TK)
     ===================================================================== */
  const MONTHS = { JAN: 'janvier', FEB: 'février', MAR: 'mars', APR: 'avril', MAY: 'mai', JUN: 'juin',
    JUL: 'juillet', AUG: 'août', SEP: 'septembre', OCT: 'octobre', NOV: 'novembre', DEC: 'décembre' };
  const MON_IDX = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
  const EN_MONTHS = { JAN: 'January', FEB: 'February', MAR: 'March', APR: 'April', MAY: 'May', JUN: 'June',
    JUL: 'July', AUG: 'August', SEP: 'September', OCT: 'October', NOV: 'November', DEC: 'December' };
  const enDate = (dd, mon) => { const d = parseInt(dd, 10); return `${d}${d === 1 ? 'st' : ''} ${EN_MONTHS[mon] || mon}`; };
  const dateTxt = (en, dd, mon) => (en ? enDate(dd, mon) : frDate(dd, mon));
  const timeTxt = (en, t) => (t ? (en ? `${t.slice(0, 2)}:${t.slice(2)}` : frTime(t)) : '');
  const frDate = (dd, mon) => { const d = parseInt(dd, 10); return `${d === 1 ? '1er' : d} ${MONTHS[mon] || mon.toLowerCase()}`; };
  const frTime = (t) => (t ? `${t.slice(0, 2)}h${t.slice(2)}` : '');
  const dayNum = (d) => (MON_IDX[d.slice(2)] || 0) * 31 + parseInt(d.slice(0, 2), 10);

  const RE_FARE_TOTAL = /^\s*([A-Z]{3})\s+([\d.,]+)\s+TOTAL\b/;
  const RE_FARE_ROW = /^\s*X?([A-Z]{3})\s+([A-Z0-9]{2})\s+(?:(\d{1,4})\s+)?[A-Z]\s+(?:\*?[A-Z]\s+)?(?:(\d{2}[A-Z]{3})\s+)?(?:\d{4}\s+)?\S+\s+(?:(?:\d{2}[A-Z]{3}){1,2}\s+)?(\d{1,2}P|\d{1,3}K|\d{1,3}|NIL)\s*$/;
  const RE_SURFACE = /^\s*[A-Z]{3}\s+S\s*U\s*R\s*F\s*A\s*C\s*E\s*$/;

  function parseFare(raw) {
    const lines = norm(raw).split(/\r?\n/);
    let ti = -1, total = null, cur = 'DZD', agt = 0;
    lines.forEach((l, i) => {
      const m = l.match(RE_FARE_TOTAL);
      if (m) {
        ti = i; total = toNum(m[2]); cur = m[1];
        const a = l.match(/INCL\s+([\d.,]+)\s+AGT\s+FEE/i);
        agt = a ? (toNum(a[1]) || 0) : 0;
      }
    });
    // pas de ligne TOTAL (sélection coupée) : dernier montant "DZD n" sans code de taxe, après le tableau
    const loose = total === null;
    if (loose) ti = lines.length;
    let end = -1;
    for (let i = ti - 1; i >= 0; i--) { if (RE_FARE_ROW.test(lines[i])) { end = i; break; } }
    if (end < 0) return null;
    if (loose) {
      for (let i = end + 1; i < lines.length; i++) {
        const m = lines[i].match(/^\s*(DZD|TND)\s*(\d[\d.,]*)(?![\d.,-])/);
        if (m) { total = toNum(m[2]); cur = m[1]; }
      }
      if (total === null) return null;
    }
    let start = end;
    while (start - 1 >= 0 && (RE_FARE_ROW.test(lines[start - 1]) || RE_SURFACE.test(lines[start - 1]))) start--;
    let origin = null;
    if (start - 1 >= 0) {
      const o = lines[start - 1].match(/^\s*([A-Z]{3})\s*$/);
      if (o) { origin = o[1]; start--; }
    }
    const block = lines.slice(start, end + 1).map((l) => l.replace(/\s+$/, ''));
    const rows = [];
    block.forEach((l) => {
      const m = l.match(RE_FARE_ROW);
      if (m) rows.push({ city: m[1], al: m[2], no: m[3] || '', date: m[4] || null, bag: m[5], conn: /^\s*X[A-Z]{3}\s/.test(l) });
    });
    let tndBase = null;
    for (let i = end + 1; i < lines.length; i++) {
      const m = lines[i].match(/^\s*TND\s*(\d[\d.,]*)\s+\S/);
      if (m) { tndBase = toNum(m[1]); break; }
    }
    return { total, cur, origin, rows, block, agt, tndBase };
  }

  function bagTxt(b, en) {
    const m = b.match(/^(\d+)(P|K)?$/);
    if (m && !m[2]) m[2] = 'K';
    if (b === 'NIL' || (m && Number(m[1]) === 0)) return en ? 'without baggage' : 'sans bagage';
    if (en) return m[2] === 'P' ? `${m[1]} piece${Number(m[1]) > 1 ? 's' : ''} of baggage` : `${m[1]}kg of baggage`;
    if (m[2] === 'P') return `${m[1]} pièce${Number(m[1]) > 1 ? 's' : ''} de bagage`;
    return `${m[1]}kg de bagage`;
  }
  const uniq = (a) => a.filter((x, i) => a.indexOf(x) === i);
  const avec = (t, en) => (en ? (t.indexOf('without') === 0 ? t : 'with ' + t) : (t.indexOf('sans') === 0 ? t : 'avec ' + t));

  // plusieurs tableaux de tarif sélectionnés : un message par tableau, type de passager lu dans la base tarifaire (/CH = CHD, /IN = INF)
  function buildFareMulti(raw, lang, opts) {
    const lines = norm(raw).split(/\r?\n/);
    const heads = [];
    lines.forEach((l, i) => { if (/\bFLGT\b/.test(l) && /FARE\s+BASIS/.test(l)) heads.push(i); });
    if (heads.length < 2) return null;
    const parts = heads.map((h, k) => {
      const txt = lines.slice(h, k + 1 < heads.length ? heads[k + 1] : lines.length).join('\n');
      const f = parseFare(txt);
      const tp = f ? (f.block.some((l) => /\/CH\d*(?:\s|$)/.test(l)) ? 'CHD' : f.block.some((l) => /\/IN\d*(?:\s|$)/.test(l)) ? 'INF' : 'ADT') : null;
      return { txt, f, tp };
    }).filter((x) => x.f);
    if (parts.length < 2) return null;
    const typed = parts.some((x) => x.tp !== 'ADT');
    const out = [];
    parts.forEach((x, i) => {
      const r = buildFare(x.txt, lang, Object.assign({}, opts, { _single: true, paxLabel: typed ? x.tp : null }));
      if (!r.ok) return;
      if (out.length) out.push([T('')]);
      r.lines.forEach((l) => out.push(l));
    });
    if (!out.length) return null;
    const res = finish('fare', out);
    return res;
  }

  function buildFare(raw, lang, opts) {
    opts = opts || {};
    const en = lang === 'en';
    if (!opts._single) { const m = buildFareMulti(raw, lang, opts); if (m) return m; }
    const f = parseFare(raw);
    if (!f) return { ok: false, kind: 'fare' };
    let price = `${fmt(f.total)} ${f.cur}`;
    const tnd = f.cur === 'TND';
    if (tnd) {
      const g = !!opts.gouraya;
      const v = ((f.tndBase || 0) * (g ? TND_FARE_PCT_GOURAYA : TND_FARE_PCT) + f.total) * (g ? TND_RATE_GOURAYA : TND_RATE);
      price = `${String(Math.round(v * 100) / 100).replace(/^(\d+)/, (d) => d.replace(/\B(?=(\d{3})+(?!\d))/g, ' '))} DZD ${en ? 'per passenger' : 'par passager'}${opts.paxLabel ? ' ' + opts.paxLabel : ''}`;
    }
    if (opts.paxLabel && !tnd) price += en ? ` per passenger ${opts.paxLabel}` : ` par passager ${opts.paxLabel}`;
    const rows = f.rows;
    const fromAlgeria = !f.origin || DOMESTIC.has(f.origin);

    // départ d'Algérie vers une destination soumise à l'ACD : calcul spécial, on prévient seulement
    if (!tnd && fromAlgeria && rows.some((r) => !r.conn && r.city !== f.origin && ACD_DEST.has(r.city))) {
      return finish('fare', [[T(en ? 'This destination requires an ACD' : 'Cette destination necessite une ACD')]]);
    }

    // départ hors d'Algérie : total (hors frais agence) converti via l'ACD, frais agence ajoutés après
    if (!tnd && f.origin && !DOMESTIC.has(f.origin) && f.cur === 'DZD') {
      const rate = Number(opts.rate) || ACD_RATE, official = Number(opts.official) || ACD_OFFICIAL, step = Number(opts.step) || ACD_STEP;
      const base = f.total - f.agt;
      const euro = acdEuro(base, official, step);
      const acdDzd = Math.round(euro * rate);
      const billet = acdDzd + FEE_ACD + f.agt;
      const eq = '='.repeat(26);
      const res = finish('fare', [
        [T(en ? 'Hello,' : 'Bonjour,')], [T('')],
        [T(en ? 'Please find below the quote details, per passenger:' : 'Veuillez trouver ci-dessous le détail du devis, par passager :')], [T('')],
        [T(en ? `* ACD fee: ${group(FEE_ACD)} DZD` : `* Frais ACD : ${group(FEE_ACD)} DZD`)],
        [T('* Total : '), T(`${group(billet)} DZD`, true), T(en ? ' (ACD fee included)' : ' (Frais ACD inclus)')],
        [T('')], [T(eq)], [T('')],
        [T(en ? 'Conditions:' : 'Conditions :')],
        [T(en ? '* ACD fees are non-refundable.' : '* Les frais ACD ne sont pas remboursables.')],
        [T(en ? '* A passport scan is required to confirm the booking.' : '* Le scan du passeport est obligatoire pour confirmer la réservation.')],
        [T('')], [T(eq)], [T('')],
        [T(en ? 'Best regards.' : 'Cordialement.')],
      ]);
      Object.assign(res, { acd: true, euro, acdDzd, rate, official, billet });
      return res;
    }
    const lastCity = rows.length ? rows[rows.length - 1].city : null;
    const roundTrip = f.origin && rows.length >= 2 && (lastCity === f.origin || (DOMESTIC.has(lastCity) && DOMESTIC.has(f.origin)));
    let split = -1;
    if (roundTrip && rows.every((r) => r.date)) {
      let best = 0;
      for (let i = 0; i < rows.length - 1; i++) {
        let gap = dayNum(rows[i + 1].date) - dayNum(rows[i].date);
        if (gap < 0) gap += 12 * 31;       // passage d'une année à l'autre (décembre -> janvier)
        if (gap > best) { best = gap; split = i; }
      }
      if (best < 2) split = -1;
    }
    let sentence;
    const openRows = rows.filter((r) => !r.date);
    const bt = (r) => bagTxt(r.bag, en);
    if (openRows.length) {
      const lastOpen = !rows[rows.length - 1].date;
      if (en) {
        sentence = rows.length === 1 ? `Open ticket fare : ${price}`
          : `Ticket fare with ${lastOpen ? 'open return' : 'an open segment'} : ${price}`;
      } else {
        sentence = rows.length === 1
          ? `Tarif du billet ouvert : ${price}`
          : `Tarif du billet avec ${lastOpen ? 'retour' : 'segment'} ouvert : ${price}`;
      }
    } else if (split >= 0 && rows.every((r) => /K$|^\d{2,3}$/.test(r.bag)) && uniq(rows.map(bt)).length === 1) {
      sentence = en ? `The fare with ${bt(rows[0])} outbound and return is : ${price}`
        : `Le tarif ${avec(bt(rows[0]))} aller et au retour est : ${price}`;
    } else if (rows.length > 2 && uniq(rows.map(bt)).length === 1) {
      sentence = en ? `The fare with ${bt(rows[0]).replace(/^without /, 'no ')} is : ${price}`.replace('with no baggage', 'without baggage')
        : `Le tarif ${avec(bt(rows[0]))} est : ${price}`;
    } else if (split >= 0) {
      const out = uniq(rows.slice(0, split + 1).map(bt)).join(en ? ' then ' : ' puis ');
      const ret = uniq(rows.slice(split + 1).map(bt)).join(en ? ' then ' : ' puis ');
      if (en) {
        sentence = out === ret
          ? `Fare ${avec(out, true)} on the outbound and return is : ${price}`
          : `Fare ${avec(out, true)} on the outbound and ${ret} on the return is : ${price}`;
      } else {
        sentence = out === ret
          ? `Tarif ${avec(out)} à l'aller et au retour est : ${price}`
          : `Tarif ${avec(out)} à l'aller et ${ret} au retour est : ${price}`;
      }
    } else if (rows.length === 1) {
      sentence = `${en ? 'Fare' : 'Tarif'} ${avec(bt(rows[0]), en)} ${en ? 'is' : 'est'} : ${price}`;
    } else {
      const bags = uniq(rows.map(bt));
      sentence = bags.length === 1
        ? `${en ? 'Fare' : 'Tarif'} ${avec(bags[0], en)} ${en ? 'is' : 'est'} : ${price}`
        : `${en ? 'Fare is' : 'Tarif est'} : ${price} (${rows.map((r) => `${r.al} ${r.no} : ${bt(r)}`).join(', ')})`;
    }
    const lines = [[T(sentence)]].concat(f.block.map((l) => [T(l)]));
    const out = finish('fare', lines);
    out.tnd = tnd;
    return out;
  }

  const RE_SEGFULL = /^\s*(\d+)\s+([A-Z0-9]{2})\s*(\d{1,4})\s+([A-Z])\s+\*?(\d{2})([A-Z]{3})\*?\s+\d?\s*([A-Z]{3})([A-Z]{3})\s+([A-Z]{2})(\d*)\s*(.*)$/;
  const ST_CANCEL = { UN: 1, UC: 1 };
  const ST_CHANGE = { TK: 1, SC: 1 };

  function parseSchedule(raw) {
    const segs = [];
    norm(raw).split(/\r?\n/).forEach((l) => {
      const m = l.match(RE_SEGFULL);
      if (!m) return;
      const tm = m[11].match(/\b(\d{4})\b/);
      segs.push({
        num: Number(m[1]), al: m[2], no: m[3], dd: m[5], mon: m[6], dep: m[7], arr: m[8],
        status: m[9], time: tm ? tm[1] : '',
      });
    });
    if (!segs.some((s) => ST_CANCEL[s.status] || ST_CHANGE[s.status])) return null;
    return segs;
  }

  function buildSchedule(raw, lang) {
    const en = lang === 'en';
    const segs = parseSchedule(raw);
    if (!segs) return { ok: false, kind: 'schedule' };
    const origin = segs[0].dep;
    const isRet = (s) => s.arr === origin && s.dep !== origin;
    const label = (s) => (en ? (isRet(s) ? 'return' : 'outbound') : (isRet(s) ? 'de retour' : "d'aller"));
    const cancelled = segs.filter((s) => ST_CANCEL[s.status]);
    const changed = segs.filter((s) => ST_CHANGE[s.status]);
    const used = new Set();
    const when = (s) => (en ? `scheduled on ${enDate(s.dd, s.mon)} at ${timeTxt(true, s.time)}` : `prévu le ${frDate(s.dd, s.mon)} à ${frTime(s.time)}`);
    const sentences = [];
    cancelled.forEach((c) => {
      const t = changed.find((x) => !used.has(x) && x.dep === c.dep && x.arr === c.arr);
      if (t) {
        used.add(t);
        sentences.push(en ? `The ${label(c)} flight ${c.al} ${c.no} ${when(c)} has been cancelled and replaced by flight ${t.al} ${t.no} ${when(t)}`
          : `Le vol ${label(c)} ${c.al} ${c.no} ${when(c)} a été annulé et remplacé par le vol ${t.al} ${t.no} ${when(t)}`);
      } else {
        sentences.push(en ? `The ${label(c)} flight ${c.al} ${c.no} ${when(c)} has been cancelled`
          : `Le vol ${label(c)} ${c.al} ${c.no} ${when(c)} a été annulé`);
      }
    });
    changed.filter((t) => !used.has(t)).forEach((t) => {
      sentences.push(en ? `The ${label(t)} flight ${t.al} ${t.no} is now ${when(t)}`
        : `Le vol ${label(t)} ${t.al} ${t.no} est désormais ${when(t)}`);
    });

    // annulation (UN) : on commence directement par la phrase du vol ; changement d'horaires seul : avec l'en-tête
    const lines = cancelled.length ? [] : [[T(en ? 'The flight plan has had a schedule change :' : "Le plan de vol a connu un changement d'horaires :")], [T('')]];
    sentences.forEach((x, i) => lines.push([T(x + (i === sentences.length - 1 ? ' :' : '.'))]));
    lines.push([T('')]);
    const pnr = extractPnr(raw);
    if (pnr) {
      if (pnr.rp) lines.push([T(pnr.rp)]);
      pnr.body.forEach((l) => lines.push([T(l)]));
    }
    const closing = cancelled.length
      ? (en ? 'In this case you can benefit from a free change, which must be made within + or - 7 days of the original date , or a refund without penalty .'
        : 'Dans ce cas, vous pouvez bénéficier du changement sans frais qui doit se faire à + ou - 7 jours de la date initiale , ou un remboursement sans pénalité .')
      : (en ? 'In this case you can benefit from a free change, or a full refund. The change must be made within + or - 7 days of the original date.'
        : 'Dans ce cas, vous pouvez bénéficier du changement sans frais , ou un remboursement total , Le changement doit se faire à + ou - 7 jours de la date initiale.');
    lines.push([T('')], [T(closing)]);
    return finish('schedule', lines);
  }

  const ST_EXPIRED = { HX: 1, NO: 1 };

  // PNR (RP + passager) sans aucun segment actif : réservation expirée
  function isExpired(raw) {
    const lines = norm(raw).split(/\r?\n/);
    if (!lines.some((l) => RE_RP.test(l)) || !lines.some((l) => RE_PAX.test(l))) return false;
    const segLines = lines.filter((l) => RE_SEG.test(l));
    if (!segLines.length) return lines.some((l) => /^\s*\d+\s+APE?\s+\S/.test(l));
    return segLines.every((l) => { const m = l.match(RE_SEGFULL); return m && ST_EXPIRED[m[9]]; });
  }

  function buildExpired(lang) {
    return finish('expired', [[T(lang === 'en' ? 'Hello , the reservation has expired , please create a new one .'
      : 'Bonjour , réservation expirée , merci de créer une nouvelle .')]]);
  }

  /* ---------- écran de disponibilité (SN15APRALGDOH/AAH ... AMADEUS SCHEDULES) ---------- */
  function parseAvail(raw) {
    const lines = norm(raw).split(/\r?\n/).map((l) => l.replace(/\s+$/, ''));
    const RE_H = /^\s*(?:>\s*)?(?:SN|A)(\d{2})([A-Z]{3})([A-Z]{3})([A-Z]{3})(?:\/A([A-Z0-9]{2}))?/;
    const RE_ECHO = /^\s*>?\s*(?:SN|A)\d{2}[A-Z]{3}[A-Z]{6}\S*\s*$/i;
    const RE_F = /^\s*(?:\d{1,2}[A-Z]?:\s*|\d{1,2}\s+|(?:\d{1,2}\s*)?[A-Z0-9]{2}:\s*)?(?:[A-Z0-9]{2}\*)?[A-Z0-9]{2}\s*\d{1,4}\s+((?:[A-Z][0-9A-Z]\s+){3,}\/[A-Z]{3}.*)$/;
    const RE_C = /^\s+(?:[A-Z][0-9A-Z]\s*)+$/;
    const fis = [];
    lines.forEach((l, i) => { if (RE_F.test(l)) fis.push(i); });
    const hasTitle = lines.some((l) => /AMADEUS\s+SCHEDULES/i.test(l));
    const noFlight = lines.some((l) => /NO\s+FLIGHT\s+FOR\s+THIS\s+CITY\s+PAIR/i.test(l));

    // dernier bloc de lignes de vol (vol + lignes de classes qui suivent)
    if (fis.length) {
      const first = fis[0];
      let end = first, seats = false;
      for (let i = first; i < lines.length; i++) {
        const l = lines[i];
        if (!l.trim()) break;
        const f = l.match(RE_F);
        let cls = null;
        if (f) cls = f[1].split('/')[0];
        else if (RE_C.test(l)) cls = l;
        else if (/^\s*(?:\d{1,2}[A-Z]?:\s*|\d{1,2}\s+|(?:\d{1,2}\s*)?[A-Z0-9]{2}:\s*)?(?:[A-Z0-9]{2}\*)?[A-Z0-9]{2}\s*\d{1,4}\s/.test(l) && i > first) cls = '';
        else break;
        end = i;
        if (/\b[A-Z]\d\b/.test(cls)) seats = true;
      }
      let hi = -1;
      for (let i = first; i >= 0; i--) { if (RE_H.test(lines[i])) { hi = i; break; } }
      if (seats) {
        // date de recherche : en-tête SN29DEC... ou ligne de titre "... 29DEC 0000"
        let dd = null, mon = null;
        for (let i = first; i >= 0 && !dd; i--) {
          const h = lines[i].match(RE_H);
          if (h) { dd = h[1]; mon = h[2]; break; }
          const t = lines[i].match(/AMADEUS\s+SCHEDULES.*?(\d{2})([A-Z]{3})\s+\d{4}\s*$/i);
          if (t) { dd = t[1]; mon = t[2]; }
        }
        return { seats: true, dd, mon, block: lines.slice(first, end + 1) };
      }
      // aucune place : on a besoin de l'écran complet (en-tête SN...)
      if (!hasTitle && hi < 0) return { seats: false, noHeader: true, block: lines.slice(first, end + 1), from: null, to: null };
      let start = hi >= 0 ? hi : first;
      if (hi > 0 && RE_ECHO.test(lines[hi - 1])) start = hi - 1;
      const h = hi >= 0 ? lines[hi].match(RE_H) : null;
      let dd = null, mon = null, from = null, to = null, al = null;
      if (h) { dd = h[1]; mon = h[2]; from = h[3]; to = h[4]; al = h[5] || null; }
      else {
        const d = lines.join('\n').match(/(\d{2})([A-Z]{3})\s+\d{4}/);
        const r = lines[first].match(/\/([A-Z]{3})\s*\d?\s+([A-Z]{3})\b/);
        if (d) { dd = d[1]; mon = d[2]; }
        if (r) { from = r[1]; to = r[2]; }
      }
      return { seats: false, dd, mon, from, to, al, block: lines.slice(start, end + 1) };
    }

    // aucun vol pour cette paire de villes
    if (hasTitle && noFlight) {
      let hi = -1;
      for (let i = 0; i < lines.length; i++) { if (RE_H.test(lines[i])) { hi = i; break; } }
      if (hi < 0) return null;
      const h = lines[hi].match(RE_H);
      let end = hi;
      for (let i = hi; i < lines.length; i++) { if (!lines[i].trim()) break; end = i; }
      const start = hi > 0 && RE_ECHO.test(lines[hi - 1]) ? hi - 1 : hi;
      return { seats: false, noFlight: true, dd: h[1], mon: h[2], from: h[3], to: h[4], al: h[5] || null, block: lines.slice(start, end + 1) };
    }
    return null;
  }

  const MON3 = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);

  // options de vol (avec escales) d'un écran SN : une option = vol(s) numérotés ; +1 = lendemain
  function parseAvailOptions(block, dd, mon, now) {
    const RE = /^\s*(\d{1,2})?\s*(?:[A-Z0-9]{2}:)?([A-Z0-9]{2})\s*(\d{1,4})\s+(?:[A-Z][0-9A-Z]\s+)+\/([A-Z]{3})\s+(?:\d\s+)?([A-Z]{3})\s+(?:\d\s+)?(\d{4})(?:\+(\d))?\s+(\d{4})(?:\+(\d))?/;
    const ref = now || new Date();
    let yr = ref.getFullYear();
    if (MON_IDX[mon] < ref.getMonth() - 1) yr += 1;
    const base = new Date(yr, MON_IDX[mon], Number(dd));
    const plus = (n) => new Date(base.getFullYear(), base.getMonth(), base.getDate() + Number(n || 0));
    const out = [];
    let cur = null;
    block.forEach((l) => {
      const m = l.match(RE);
      if (!m) return;
      if (m[1] || !cur) { cur = { idx: m[1] || String(out.length + 1), legs: [] }; out.push(cur); }
      cur.legs.push({ al: m[2], no: m[3], from: m[4], to: m[5], dt: m[6], dep: plus(m[7]), at: m[8], arr: plus(m[9]) });
    });
    return out;
  }

  // plusieurs écrans de disponibilité sélectionnés ensemble (aller + retour) : on les coupe à chaque titre « AMADEUS SCHEDULES »
  function splitAvailScreens(raw) {
    const lines = norm(raw).split(/\r?\n/);
    const at = [];
    lines.forEach((l, i) => { if (/AMADEUS\s+SCHEDULES/i.test(l)) at.push(i); });
    if (at.length < 2) return [];
    const RE_CMD = /^\s*>?\s*(?:SN|A)\d{2}[A-Z]{3}[A-Z]{6}\S*\s*$/i;
    const out = [];
    for (let k = 0; k < at.length; k++) {
      let from = at[k];
      if (k > 0 && from > 0 && RE_CMD.test(lines[from - 1])) from -= 1;
      let to = k + 1 < at.length ? at[k + 1] : lines.length;
      if (k + 1 < at.length && to > 0 && RE_CMD.test(lines[to - 1])) to -= 1;
      out.push(lines.slice(k === 0 ? 0 : from, to).join('\n'));
    }
    return out;
  }

  function buildAvail(raw, lang, o) {
    const now = o && o.now ? new Date(o.now) : new Date();
    const screens = splitAvailScreens(raw);
    if (screens.length >= 2) {
      const en0 = lang === 'en';
      const parts = screens.map((sc) => parseAvail(sc));
      if (parts.every((a) => a && a.seats && a.dd && a.mon)) {
        const all = parts.map((a) => parseAvailOptions(a.block, a.dd, a.mon, now));
        if (all.every((x) => x.length)) {
          const dt = (d) => `${d.getDate()} ${en0 ? EN_MONTHS[MON3[d.getMonth()]] : cap(MONTHS[MON3[d.getMonth()]])}`;
          const tm = (t) => (en0 ? `${t.slice(0, 2)}:${t.slice(2)}` : frTime(t));
          const titles = parts.length === 2 ? (en0 ? ['Outbound :', 'Return :'] : ['Aller :', 'Retour :']) : parts.map((_, i) => (en0 ? `Trip ${i + 1} :` : `Trajet ${i + 1} :`));
          const lines = [[T(en0 ? 'Please choose a flight :' : 'Merci de choisir un vol :')]];
          all.forEach((opts, k) => {
            lines.push([T('')], [T(titles[k], true)]);
            opts.forEach((op, n) => {
              lines.push([T('')]);
              op.legs.forEach((g, i) => {
                const txt = `${g.al} ${g.no} ${g.from} ${dt(g.dep)} ${tm(g.dt)} - ${g.to} ${dt(g.arr)} ${tm(g.at)}`;
                lines.push([T(i === 0 ? `${n + 1}.  ${txt}` : `      ${txt}`)]);
              });
            });
          });
          return finish('avail', lines);
        }
      }
    }
    const a = parseAvail(raw);
    if (!a) return { ok: false, kind: 'avail' };
    const en = lang === 'en';
    if (a.seats) {
      const lines = [[T(en ? 'Please choose a flight :' : 'Merci de choisir un vol :')]];
      const opts = a.dd && a.mon ? parseAvailOptions(a.block, a.dd, a.mon, now) : [];
      if (opts.length) {
        const dt = (d) => `${d.getDate()} ${en ? EN_MONTHS[MON3[d.getMonth()]] : cap(MONTHS[MON3[d.getMonth()]])}`;
        const tm = (t) => (en ? `${t.slice(0, 2)}:${t.slice(2)}` : frTime(t));
        opts.forEach((o) => {
          lines.push([T('')]);
          o.legs.forEach((g, i) => {
            const txt = `${g.al} ${g.no} ${g.from} ${dt(g.dep)} ${tm(g.dt)} - ${g.to} ${dt(g.arr)} ${tm(g.at)}`;
            lines.push([T(i === 0 ? `${o.idx}.  ${txt}` : `      ${txt}`)]);
          });
        });
        return finish('avail', lines);
      }
      a.block.forEach((l) => lines.push([T(l)]));
      return finish('avail', lines);
    }
    const when = a.dd ? (en ? ` on ${enDate(a.dd, a.mon)}` : ` le ${frDate(a.dd, a.mon)}`) : '';
    if (a.noFlight) {
      const l0 = [[T((en ? 'No scheduled flight' : 'Pas de vol programmé') + when + (a.from && a.to ? ` ${a.from}-${a.to}` : '') +
        (a.al ? (en ? ` with ${a.al}` : ` avec ${a.al}`) : '') + ' :')]];
      a.block.forEach((l) => l0.push([T(l)]));
      l0.push([T(en ? 'Please check availability on the platform' : 'Merci de vérifier la disponibilité sur la plateforme')]);
      return finish('avail', l0);
    }
    const route = a.from && a.to ? ` ${a.from}-${a.to}` : '';
    const with_ = a.al ? (en ? ` with ${a.al}` : ` avec ${a.al}`) : '';
    const lines = [[T(en ? `Flight full${when}${route}${with_} :` : `Vol complet${when}${route}${with_} :`)]];
    a.block.forEach((l) => lines.push([T(l)]));
    lines.push([T(en ? 'Please check availability on the platform' : 'Merci de vérifier la disponibilité sur la plateforme')]);
    return finish('avail', lines);
  }

  /* ---------- plusieurs types de passagers (ADT / CHD / INF) avec des montants différents ---------- */
  function splitPricing(raw) {
    const lines = norm(raw).split(/\r?\n/);
    const NUM = '\\s+[A-Z]{3}\\s+(-?[\\d.,]+-?)\\s*$';
    const reAdd = new RegExp('^\\s*' + LBL_ADDCOLL + NUM, 'i');
    const reGrand = new RegExp('^\\s*GRAND\\s+TOTAL' + NUM, 'i');
    const reDiff = new RegExp('^\\s*TICKET\\s+DIFFERENCE' + NUM, 'i');
    const rePen = new RegExp('^\\s*PENALTY' + NUM, 'i');
    const reHead = /^\s*\d{2}\s+\S.*\((ADT|CHD|INF)\)\s*$/;
    const useAdd = lines.some((l) => reAdd.test(l));
    const term = useAdd ? reAdd : reGrand;
    const blocks = [];
    let cur = { type: null, diff: null, pen: null, grand: null };
    lines.forEach((l) => {
      let m;
      if ((m = l.match(reHead))) { cur = { type: m[1], diff: null, pen: null, grand: null }; return; }
      if ((m = l.match(reDiff))) cur.diff = toNum(m[1]);
      else if ((m = l.match(rePen))) cur.pen = toNum(m[1]);
      else if ((m = l.match(reGrand)) && !useAdd) cur.grand = toNum(m[1]);
      if ((m = l.match(term))) {
        blocks.push({ type: cur.type, diff: cur.diff, pen: cur.pen, total: toNum(m[1]) });
        cur = { type: null, diff: null, pen: null, grand: null };
      }
    });
    return blocks;
  }

  function buildMulti(raw, opts, fallbackPnr) {
    const blocks = splitPricing(raw).filter((b) => b.total !== null);
    if (blocks.length < 2) return null;
    const key = (b) => [b.pen, b.diff, b.total].join('|');
    const distinct = [];
    blocks.forEach((b) => { if (!distinct.some((d) => key(d) === key(b) && d.type === b.type)) distinct.push(b); });
    if (new Set(blocks.map(key)).size < 2) return null;     // tous identiques : format habituel

    // types : ceux lus dans l'écran, sinon déduits des montants (le plus grand = ADT, puis CHD, puis INF)
    const ORDER = ['ADT', 'CHD', 'INF'];
    let entries;
    if (distinct.every((b) => b.type)) entries = distinct.map((b) => Object.assign({}, b, { label: b.type }));
    else {
      const byAmount = [];
      blocks.forEach((b) => { if (!byAmount.some((d) => key(d) === key(b))) byAmount.push(b); });
      byAmount.sort((a, b) => b.total - a.total);
      entries = byAmount.map((b, i) => Object.assign({}, b, { label: ORDER[i] || `PAX ${i + 1}` }));
    }
    entries.sort((a, b) => ORDER.indexOf(a.label) - ORDER.indexOf(b.label));

    const cur = (parsePricing(raw) || {}).cur || 'DZD';
    const rs = entries.map((e) => build(raw, Object.assign({}, opts, { pricing: { cur, total: e.total, totalLabel: 'TOTAL ADD COLL', diff: e.diff, pen: e.pen } }), fallbackPnr));
    if (rs.some((r) => !r.ok)) return null;
    const en = opts && opts.lang === 'en';
    const r0 = rs[0];
    const allAcd = rs.every((r) => r.acd);
    const lines = [[T(en ? 'Hello,' : 'Bonjour,')]];
    if (allAcd) {
      const eq = '='.repeat(26);
      lines.push([T('')], [T(en ? 'Please find below the quote details, per passenger:' : 'Veuillez trouver ci-dessous le détail du devis, par passager :')]);
      rs.forEach((r, i) => {
        lines.push([T('')], [T(en ? `Per passenger ${entries[i].label} :` : `Par passager ${entries[i].label} :`)],
          [T(en ? `* ACD fee: ${group(r.acdFee)} ${cur}` : `* Frais ACD : ${group(r.acdFee)} ${cur}`)],
          [T('* Total : '), T(`${group(r.billet)} ${cur}`, true), T(en ? ' (ACD fee included)' : ' (Frais ACD inclus)')]);
      });
      lines.push([T('')], [T(eq)], [T('')],
        [T(en ? 'Conditions:' : 'Conditions :')],
        [T(en ? '* ACD fees are non-refundable.' : '* Les frais ACD ne sont pas remboursables.')],
        [T(en ? '* A passport scan is required to confirm the booking.' : '* Le scan du passeport est obligatoire pour confirmer la réservation.')],
        [T('')], [T(eq)], [T('')]);
      r0.pricedSegs.forEach((sg) => lines.push([T(sg.line.replace(/^\s*\d+\s+/, ''))]));
    } else {
      rs.forEach((r, i) => {
        const e = entries[i];
        const show = (v) => (v == null ? v : v);
        lines.push([T(en ? `Per passenger ${e.label}` : `Par passager ${e.label}`)], [T('')],
          [T(en ? `Total              :    ${fmt(e.total)} ${cur}  + service fee   :  ${group(r.fee)}  ${cur} Ticket =  `
               : `Le totale              :    ${fmt(e.total)} ${cur}  + frais de service   :  ${group(r.fee)}  ${cur} Billet =  `),
            T(`${fmt(r.billet)} ${cur}`, true)],
          [T(en ? `Penalty          :    ${fmt(show(e.pen))}  ${cur}` : `La pénalité          :    ${fmt(show(e.pen))}  ${cur}`)],
          [T(en ? `Fare difference   :     ${fmt(e.diff == null ? e.diff : Math.max(0, e.diff))} ${cur}` : `sur classement   :     ${fmt(e.diff == null ? e.diff : Math.max(0, e.diff))} ${cur}`)],
          [T('')]);
      });
      lines.push([T(SEP)], [T('')]);
      const pnr = extractPnr(raw) || fallbackPnr;
      if (pnr) {
        if (pnr.rp) lines.push([T(pnr.rp)]);
        notFlown(pnr.body).forEach((l) => {
          const m = l.match(RE_SEG_DATE);
          lines.push(m ? [T(m[1]), T(m[2], true), T(m[3])] : [T(l)]);
        });
        lines.push([T('')], [T(SEP)]);
      }
      lines.push([T('')], [T(en ? 'Please let us know which passengers are concerned by this change .'
        : 'Nous vous remercions de bien vouloir nous indiquer les passagers concernés par ce changement .')]);
    }
    const out = finish('pricing', lines);
    Object.assign(out, { pricing: { cur, total: entries[0].total }, billet: r0.billet, fee: r0.fee, acd: allAcd, autoAcd: r0.autoAcd, intl: r0.intl,
      euro: r0.euro, acdDzd: r0.acdDzd, acdFee: r0.acdFee, rate: r0.rate, official: r0.official, pricedSegs: r0.pricedSegs, multi: entries.map((e) => e.label) });
    return out;
  }

  /* ---------- remboursement : REFUND RECORD (montant FP - frais de service) ---------- */
  function parseRefundBlock(text) {
    const t = norm(text);
    if (!/REFUND\s+RECORD/i.test(t) && !/REFUND\s+TOTAL/i.test(t)) return null;
    let fp = 0, any = false;
    t.split(/\r?\n/).forEach((l) => {
      const m = l.match(/^\s*FP\d*\s+[A-Z]+\s+(?:[A-Z]{3}\s+)?(-?[\d.,]+)\s*$/);
      if (m) { const v = toNum(m[1]); if (v !== null) { fp += v; any = true; } }
    });
    if (!any) { const m = t.match(/REFUND\s+TOTAL\s+(?:[A-Z]{3}\s+)?(-?[\d.,]+)/i); if (!m) return null; fp = toNum(m[1]); }
    const cur = (t.match(/FARE\s+PAID\s+([A-Z]{3})/i) || [])[1] || 'DZD';
    const intl = !/ITINERARY\s+DOMESTIC/i.test(t);
    const nm = t.match(/^\s*NM\s+NAME\s+(\S+\/.*?)\s*$/im);
    const doc = t.match(/^\s*D1\s+DOCUMENT\s+(\d{3})\s+(\d{10})/im);
    const ty = nm ? nm[1].match(/\((ADT|CHD|INF)\)/) : null;
    const num = (re) => { const m = t.match(re); return m ? toNum(m[1]) : null; };
    const farePaid = num(/^\s*F\s+FARE\s+PAID\s+[A-Z]{3}\s+(\d[\d.,]*)/im);
    const fareUsed = num(/^\s*U\s+FARE\s+USED\s+(\d[\d.,]*)/im);
    const comm = num(/^\s*FM\s+COMMISSION\s+(\d[\d.,]*)/im) || 0;
    const issued = (t.match(/^\s*I\s+ISSUED\s+(\d{2})([A-Z]{3})(\d{2})/im) || []).slice(1);
    return { farePaid, fareUsed, comm, prefix: doc ? doc[1] : null, issued: issued.length ? issued : null,
      nonRef: farePaid > 0 && fareUsed != null && fareUsed >= farePaid,
      amount: fp, cur, intl, rtype: ty ? ty[1] : null, name: nm ? nm[1].replace(/\s*\((ADT|CHD|INF)\)/, '').trim() : null, ticketNo: doc ? `${doc[1]}-${doc[2]}` : null };
  }

  // un enregistrement par "REFUND RECORD" ; le texte s'arrête au billet (TKT-) ou à l'enregistrement suivant
  function parseRefunds(raw) {
    const lines = norm(raw).split(/\r?\n/);
    const starts = [];
    lines.forEach((l, i) => { if (/^\s*REFUND\s+RECORD\b/i.test(l)) starts.push(i); });
    if (!starts.length) { const one = parseRefundBlock(raw); return one ? [Object.assign(one, { pos: 0 })] : []; }
    const out = [];
    starts.forEach((st, k) => {
      let en = k + 1 < starts.length ? starts[k + 1] : lines.length;
      for (let i = st + 1; i < en; i++) { if (/^\s*TKT-\d{13}\b/.test(lines[i])) { en = i; break; } }
      const r = parseRefundBlock(lines.slice(st, en).join('\n'));
      if (r) out.push(Object.assign(r, { pos: st }));
    });
    return out;
  }

  function parseRefund(raw) {
    const all = parseRefunds(raw);
    return all.length ? Object.assign({}, all[0], { records: all }) : null;
  }

  /* ---------- image du billet (TKT-... / statuts des coupons) ---------- */
  const ST_TXT = { E: 'échangé', F: 'consommé', R: 'remboursé', O: 'non consommé', A: 'non consommé' };
  const ST_TXT_EN = { E: 'exchanged', F: 'used', R: 'refunded', O: 'not used', A: 'not used' };

  function parseTicket(raw) {
    let lines = norm(raw).split(/\r?\n/).map((l) => l.replace(/\s+$/, ''));
    const k = lines.findIndex((l) => /^\s*TKT-\d{13}\b/.test(l));
    if (k < 0) return null;
    const nxt = lines.findIndex((l, i) => i > k && /^\s*TKT-\d{13}\b/.test(l));
    if (nxt > 0) lines = lines.slice(0, nxt);
    const num = lines[k].match(/TKT-(\d{3})(\d{10})/);
    const od = lines.slice(k).join('\n').match(/OD-([A-Z]{3})([A-Z]{3})/);
    const segs = [];
    const re = /^\s*(\d)\s+[OX]?([A-Z]{3})\s+([A-Z0-9]{2})\s?(\d{1,4})(?:[A-Z]{2})?\s+([A-Z])\s+(\d{2}[A-Z]{3})(\d{4})?\s+[A-Z]{2}\s+[A-Z][A-Z0-9/]*\s+([A-Z])(?:\s|$)/i;
    for (let i = k + 1; i < lines.length; i++) {
      const m = lines[i].match(re);
      if (!m) continue;
      const nx = (lines[i + 1] || '').match(/^\s+([A-Z]{3})\s*$/);
      segs.push({ n: Number(m[1]), from: m[2], to: nx ? nx[1] : null, al: m[3].toUpperCase(), no: m[4], cls: m[5].toUpperCase(), date: m[6].toUpperCase(), time: m[7] || null, status: m[8].toUpperCase() });
    }
    if (!segs.length) return null;
    let nameLine = null, ptype = 'ADT';
    for (let i = k + 1; i < lines.length; i++) {
      const m = lines[i].match(/^\s*\d\.(\S.*?)(?:\s{2,}|$)/);
      if (m && m[1].indexOf('/') > 0) {
        nameLine = m[1].trim();
        const ty = lines[i].match(/\s(ADT|CHD|INF)\b/);
        if (ty) ptype = ty[1];
        break;
      }
    }
    // itinéraire complet : tous les aéroports du plan de vol, dans l'ordre (CZL-IST-CZL)
    const pts = segs.map((x) => x.from);
    const lastTo = segs[segs.length - 1].to || (od ? od[2] : null);
    if (lastTo) pts.push(lastTo);
    const route = pts.filter((c, i) => i === 0 || c !== pts[i - 1]);
    const body = lines.join('\n');
    const ref = (lines[k].match(/LOC-([A-Z0-9]{5,7})/) || [])[1] || null;
    const dm = body.match(/DOI-(\d{2})([A-Z]{3})(\d{2})/);
    const doi = dm && MON_IDX[dm[2]] != null ? { dd: dm[1], mon: dm[2], yy: dm[3], date: new Date(2000 + Number(dm[3]), MON_IDX[dm[2]], Number(dm[1])) } : null;
    const fm = body.match(/^\s*FARE\s+[A-Z]\s+([A-Z]{3})\s+(\d[\d.,]*)/m);
    const tm = body.match(/^\s*TOTAL\s+([A-Z]{3})\s+(\d[\d.,]*)\s*([A-Z]?)\s*$/m);
    const exchanged = /^\s*FO\s+\d{3}-?\d{10}/m.test(body) || !!(tm && tm[3]);
    const origin = od ? od[1] : segs[0].from;
    const dest = od ? od[2] : (segs[segs.length - 1].to || segs[0].to);
    const national = [origin, dest].concat(segs.map((x) => x.from), segs.map((x) => x.to).filter(Boolean)).every((c) => DOMESTIC.has(c));
    // taxes (TWD/TAX) : TX01 DZD 30DZ TX02 DZD 500DZ ... ; PD01 ... pour les taxes déjà payées
    const tx = [], pd = [];
    lines.slice(k).forEach((l) => {
      const re2 = /\b(TX|PD)\d{2}\s+[A-Z]{3}\s+(\d+(?:\.\d+)?)([A-Z0-9]{2})\b/g;
      let m;
      while ((m = re2.exec(l))) (m[1] === 'TX' ? tx : pd).push({ amt: Number(m[2]), code: m[3] });
    });
    const taxes = tx.length ? tx : pd;
    const v5 = (tx.concat(pd)).find((x) => x.code === 'V5');
    const i30 = taxes.findIndex((x) => x.code === 'DZ' && x.amt === 30);
    return { number: `${num[1]}-${num[2]}`, prefix: num[1], ptype, ref, doi, fare: fm ? toNum(fm[2]) : null, total: tm ? toNum(tm[2]) : null, exchanged, origin, dest, itinerary: route.join('-'), name: nameLine, segs, national,
      airAlgerie: segs.every((x) => x.al === 'AH') || num[1] === '124',
      tassili: segs.every((x) => x.al === 'SF') || num[1] === '515',
      hasTaxes: taxes.length > 0, v5: v5 ? v5.amt : null,
      dz30: tx.concat(pd).filter((x) => x.code === 'DZ' && x.amt === 30).length,
      pre30: i30 > 0 ? taxes.slice(0, i30) : [] };
  }

  // toutes les images de billet d'une sélection (une par TKT-...)
  function parseTickets(raw) {
    const lines = norm(raw).split(/\r?\n/);
    const starts = [];
    lines.forEach((l, i) => { if (/^\s*TKT-\d{13}\b/.test(l)) starts.push(i); });
    const out = [];
    starts.forEach((st, k) => {
      const t = parseTicket(lines.slice(st, k + 1 < starts.length ? starts[k + 1] : lines.length).join('\n'));
      if (t) out.push(Object.assign(t, { pos: st }));
    });
    return out;
  }

  let FEE_REFUND_CARRIER = 500, FEE_REFUND_DZ = 30, FEE_REFUND_V5 = 100, FEE_REFUND_OPEN = 500, FEE_REFUND_NOSHOW = 1500, FEE_REFUND_SF = 300, NOSHOW_HOURS = 3;

  // heure de départ d'un coupon (année déduite : la date la plus proche d'aujourd'hui)
  function departure(date, time, now) {
    if (!date || !time) return null;
    const mi = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].indexOf(date.slice(2)) + 1;
    if (!mi) return null;
    const y0 = now.getFullYear();
    let best = null;
    [y0 - 1, y0, y0 + 1].forEach((y) => {
      const d = new Date(y, Number(mi) - 1, Number(date.slice(0, 2)), Number(time.slice(0, 2)), Number(time.slice(2)));
      if (best === null || Math.abs(d - now) < Math.abs(best - now)) best = d;
    });
    return best;
  }

  // taxes non remboursables : 30 DZ, V5 et les taxes placées avant la 30 DZ (frais de réémission)
  function nonRefundTaxes(tk) {
    const items = tk.pre30.map((x) => ({ amt: x.amt, code: x.code }));
    const n30 = tk.dz30 || 1;                        // chaque taxe 30 DZ (TX et PD) est non remboursable
    for (let i = 0; i < n30; i++) items.push({ amt: FEE_REFUND_DZ, code: 'DZ' });
    const v5 = tk.v5 != null ? tk.v5 : (tk.hasTaxes ? null : FEE_REFUND_V5);
    if (v5 != null) items.push({ amt: v5, code: 'V5' });
    return { items, amount: items.reduce((a, x) => a + x.amt, 0) };
  }

  function buildTicket(raw, lang, opts) {
    const lines = norm(raw).split(/\r?\n/);
    const starts = [];
    lines.forEach((l, i) => { if (/^\s*TKT-\d{13}\b/.test(l)) starts.push(i); });
    if (starts.length < 2) return buildOneTicket(raw, lang, opts);
    const parts = starts.map((st, k) => lines.slice(st, k + 1 < starts.length ? starts[k + 1] : lines.length).join('\n'));
    const res = parts.map((x) => buildOneTicket(x, lang, opts));
    if (res.some((x) => !x.ok)) return { ok: false, kind: 'ticket' };
    if (res.every((x) => x.plain === res[0].plain)) return res[0];
    const names = parts.map((x) => { const t = parseTicket(x); return t && t.name ? t.name : ''; });
    const out = [];
    res.forEach((x, i) => { if (i) out.push([T('')]); out.push([T(names[i])]); x.lines.forEach((l) => out.push(l)); });
    return finish('ticket', out);
  }

  function buildOneTicket(raw, lang, opts) {
    const now = (opts && opts.now) ? new Date(opts.now) : new Date();
    const tk = parseTicket(raw);
    if (!tk) return { ok: false, kind: 'ticket' };
    const en = lang === 'en';
    const st = tk.segs.map((x) => x.status);
    const openLike = st.every((x) => x === 'O' || x === 'A');
    const svc = FEE_NATIONAL;
    // taxes non remboursables : 30 DZ, V5 et les taxes placées avant la 30 DZ (frais de réémission)
    const taxTxt = () => {
      const nr = nonRefundTaxes(tk);
      return { txt: nr.items.map((x) => `${x.amt} ${x.code}`).join(' + '), amount: nr.amount };
    };

    // billet expiré : 6 mois après l'émission pour un billet national, 12 mois pour un billet international
    if (openLike && tk.doi) {
      const exp = new Date(tk.doi.date.getTime());
      exp.setMonth(exp.getMonth() + (tk.national ? 6 : 12));
      if (now > exp) return finish('ticket', [[T(en ? 'The ticket has expired' : 'Le billet a expiré')]]);
    }

    // Air Algérie national : coupons O/A, classe Y ou F
    if (tk.airAlgerie && tk.national && openLike && tk.segs.every((x) => x.cls === 'Y' || x.cls === 'F')) {
      const parts = tk.segs.map((x) => {
        if (x.cls === 'F') return FEE_REFUND_OPEN;
        const d = departure(x.date, x.time, now);
        return d && d - now < NOSHOW_HOURS * 3600 * 1000 ? FEE_REFUND_NOSHOW : FEE_REFUND_OPEN;
      });
      const tx = taxTxt();
      const segSum = parts.reduce((a, b) => a + b, 0);
      const sum = segSum + tx.amount + FEE_REFUND_CARRIER + svc;
      const eq = '='.repeat(26);
      const lines = en ? [
        [T('Hello,')],
        [T(`The refund penalty is ${segSum} + ${tx.txt} + ${FEE_REFUND_CARRIER} DZD airline service fee + ${svc} service fee : `), T(`${sum} DZD`, true), T(' per passenger')],
        [T('')], [T(eq)], [T('')],
        [T('* To confirm the refund, please send a scan of the ID document !')],
        [T('')], [T(eq)],
      ] : [
        [T('Bonjour,')],
        [T(`La pénalité de remboursement est ${segSum} + ${tx.txt} + ${FEE_REFUND_CARRIER} dzd frais de service compagnie + ${svc} frais de service : `), T(`${sum} DZD`, true), T(' par passager')],
        [T('')], [T(eq)], [T('')],
        [T("* Pour confirmer le remboursement, veuillez envoyer le scan de la pièce d'identité !")],
        [T('')], [T(eq)],
      ];
      const r = finish('ticket', lines);
      r.penalty = sum;
      return r;
    }

    // Tassili Airlines (SF) national : 300 + taxes non remboursables + frais de service, pas de formulaire ni de pièce d'identité
    if (tk.tassili && tk.national && openLike) {
      const tx = taxTxt();
      const sum = FEE_REFUND_SF + tx.amount + svc;
      const r = finish('ticket', en ? [
        [T('Hello,')],
        [T(`The refund penalty is ${FEE_REFUND_SF} DZD + ${tx.txt} + ${svc} service fee : `), T(`${sum} DZD`, true), T(' per passenger')],
      ] : [
        [T('Bonjour,')],
        [T(`La pénalité de remboursement est ${FEE_REFUND_SF} DZD + ${tx.txt} + ${svc} frais de service : `), T(`${sum} DZD`, true), T(' par passager')],
      ]);
      r.penalty = sum;
      return r;
    }

    // enregistrement (check-in) en cours : on demande de revenir plus tard
    if (st.indexOf('C') >= 0) {
      return finish('ticket', [[T(en ? 'The ticket status is currently C (checked in) , please come back in a few hours'
        : 'Le statut du billet est actuellement C (check-in) , merci de revenir dans quelques heures')]]);
    }
    // tout le reste : aucun message
    return { ok: false, kind: 'ticket' };
  }

  function buildRefund(raw, opts) {
    const r = parseRefund(raw);
    if (!r) return { ok: false, kind: 'refund' };
    opts = opts || {};
    const en = opts.lang === 'en';
    const fee = opts.fee != null ? Number(opts.fee) : (r.intl ? FEE_INTERNATIONAL : FEE_NATIONAL);

    // passagers : un par billet / enregistrement, dans l'ordre de la sélection
    const tickets = parseTickets(raw);
    const records = r.records;
    const paxs = [];
    const byNo = {};
    const add = (no, name, type, pos) => {
      const key = no || ('#' + paxs.length);
      if (byNo[key]) { const p = byNo[key]; p.name = p.name || name; if (type) p.type = type; p.pos = Math.min(p.pos, pos); return p; }
      const p = { no, name, type: type || null, pos, rc: null, tk: null };
      byNo[key] = p; paxs.push(p); return p;
    };
    records.forEach((rc) => { const p = add(rc.ticketNo, rc.name, rc.rtype, rc.pos); p.rc = rc; });
    tickets.forEach((tk) => { const p = add(tk.number, tk.name, tk.ptype, tk.pos); p.tk = tk; });
    paxs.sort((a, b) => a.pos - b.pos);

    // enregistrement par type : relié à un type connu, sinon montants décroissants = ADT, CHD, INF
    const TYPES = ['ADT', 'CHD', 'INF'];
    const info = {};
    paxs.forEach((p) => { if (p.rc && p.type && !info[p.type]) info[p.type] = p.rc; });
    const loose = [];
    paxs.forEach((p) => { if (p.rc && !p.type && !loose.some((x) => x.amount === p.rc.amount)) loose.push(p.rc); });
    loose.sort((a, b) => b.amount - a.amount);
    const free = TYPES.filter((t) => !info[t]);
    loose.forEach((rc) => { const t = free.shift(); if (t) info[t] = rc; });
    paxs.forEach((p) => { if (!p.type) p.type = (p.rc && TYPES.find((t) => info[t] && info[t].amount === p.rc.amount)) || 'ADT'; });
    paxs.forEach((p) => {
      const src = p.rc || info[p.type] || r;
      p.amount = src.amount;
      p.deduct = Math.ceil((src.comm || 0) / 2);       // commission FM : partagée en 2
      p.nonRef = !!src.nonRef;
      p.net = p.amount - p.deduct - fee;
    });

    // message : un montant par type si les montants diffèrent
    const per = en ? ' per passenger' : ' par passager';
    const seen = [];
    TYPES.forEach((t) => { const p = paxs.find((x) => x.type === t); if (p && !seen.some((x) => x.net === p.net)) seen.push({ t, net: p.net }); });
    if (!seen.length) seen.push({ t: 'ADT', net: r.amount - Math.ceil((r.comm || 0) / 2) - fee });
    const nonRef = paxs.length > 0 && paxs.every((p) => p.nonRef);
    const prefix = (paxs.find((p) => p.tk) || {}).tk ? paxs.find((p) => p.tk).tk.prefix : (r.prefix || null);
    let rows;
    if (nonRef) {
      rows = [[T(en ? 'Hello ,' : 'Bonjour ,')], [T(en ? 'Non-refundable ticket,' : 'Billet non remboursable,')]];
      seen.forEach((x) => rows.push([T(en ? 'The refundable taxes amount is : ' : 'Le montant des taxes a rembourser est de : '),
        T(`${fmt(x.net)} ${r.cur}`, true), T(seen.length > 1 ? `${per} ${x.t}` : '')]));
    } else {
      const pre = en ? 'The refundable amount is : ' : 'Le montant à rembourser est : ';
      rows = seen.map((x) => [T(pre), T(`${fmt(x.net)} ${r.cur}`, true), T(seen.length > 1 ? `${per} ${x.t}` : per)]);
      // billet Air Algérie international : la pièce d'identité est indispensable
      if (r.intl && prefix === '124') {
        const eq = '='.repeat(26);
        rows.push([T(eq)], [T(en ? "Please note that a copy of the passenger's ID document is required to process the refund"
          : "Merci de noter que la copie de la pièce d'identité du passager est indispensable au traitement du remboursement")], [T('')], [T(eq)]);
      }
    }
    const res = finish('refund', rows);
    res.fee = fee;

    // formulaire : champs regroupés (12000*2 + 10000), du plus grand type au plus petit
    const ordered = TYPES.map((t) => paxs.filter((p) => p.type === t)).reduce((a, b) => a.concat(b), []);
    const grp = (fn) => {
      const g = [];
      ordered.map(fn).filter((v) => v != null && v !== '').forEach((v) => { const x = g.find((y) => y.v === v); if (x) x.n++; else g.push({ v, n: 1 }); });
      return g.map((x) => (x.n > 1 ? `${x.v}*${x.n}` : x.v)).join(' + ');
    };
    const withCur = (v) => (v ? `${v} ${r.cur}` : '');
    const tk0 = (paxs.find((p) => p.tk) || {}).tk || null;
    const taxTk = (paxs.find((p) => p.tk && p.tk.hasTaxes) || {}).tk || tk0;
    const tx = taxTk ? nonRefundTaxes(taxTk) : { items: [], amount: 0 };
    const pad2 = (n) => String(n).padStart(2, '0');
    let issue = '';
    if (tk0 && tk0.doi) issue = `${tk0.doi.dd}/${pad2(MON_IDX[tk0.doi.mon] + 1)}/${2000 + Number(tk0.doi.yy)}`;
    else if (r.issued) issue = `${r.issued[0]}/${pad2((MON_IDX[r.issued[1]] || 0) + 1)}/${2000 + Number(r.issued[2])}`;
    let coupons = [];
    if (tk0) {
      coupons = tk0.segs.filter((x) => x.status === 'O').map((x) => x.n);
      if (!coupons.length) coupons = tk0.segs.filter((x) => x.status === 'A').map((x) => x.n);
    }
    const docPrefix = tk0 ? tk0.prefix : (r.prefix || (r.ticketNo ? r.ticketNo.slice(0, 3) : null));
    if (!docPrefix || docPrefix === '124') {
      res.form = {
        ref: tk0 && tk0.ref ? tk0.ref : '',
        name: paxs.map((p) => p.name).filter(Boolean).join(' ') || r.name || '',
        doc: paxs.map((p) => p.no).filter(Boolean).join(' / ') || r.ticketNo || '',
        issue,
        total: withCur(grp((p) => (p.tk && p.tk.total != null && !p.tk.exchanged ? fmt(p.tk.total) : null))),
        coupons,
        monnaie: withCur(grp((p) => fmt(p.amount))),
        tarif: grp((p) => (p.tk && p.tk.fare != null ? fmt(p.tk.fare) : null)),
        taxes: tx.items, taxTotal: tx.items.length ? tx.amount : null,
        net: withCur(grp((p) => fmt(p.net))),
      };
      res.passengers = paxs.map((p) => ({ no: p.no, name: p.name, type: p.type, amount: p.amount, net: p.net }));
    }
    return res;
  }

  /* ---------- OPC : dernier délai pour confirmer la réservation ---------- */
  // tqt/fm : NET INCL.TAX + COMMISSION TTL -> devis ACD (départ hors Algérie, frais agence connus après tqt/fm)
  function parseTqt(raw) {
    const t = norm(raw);
    const net = t.match(/NET\s+INCL\.?TAX\s+([A-Z]{3})\s+(\d[\d.,]*)/i);
    const com = t.match(/COMMISSION\s+TTL\s+[A-Z]{3}\s+(\d[\d.,]*)/i);
    if (!net || !com) return null;
    return { cur: net[1].toUpperCase(), net: toNum(net[2]), com: toNum(com[1]) };
  }

  function buildTqt(raw, opts) {
    const q = parseTqt(raw);
    if (!q) return { ok: false, kind: 'tqt' };
    const en = opts.lang === 'en';
    const rate = Number(opts.rate) > 0 ? Number(opts.rate) : ACD_RATE;
    const official = Number(opts.official) > 0 ? Number(opts.official) : ACD_OFFICIAL;
    const step = Number(opts.step) > 0 ? Number(opts.step) : ACD_STEP;
    const euro = acdEuro(q.net, official, step);
    const acdDzd = Math.round(euro * rate);
    const billet = acdDzd + FEE_ACD + q.com;
    const eq = '='.repeat(26);
    const res = finish('tqt', [
      [T(en ? 'Hello,' : 'Bonjour,')], [T('')],
      [T(en ? 'Please find below the quote details, per passenger:' : 'Veuillez trouver ci-dessous le détail du devis, par passager :')], [T('')],
      [T(en ? `* ACD fee: ${group(FEE_ACD)} DZD` : `* Frais ACD : ${group(FEE_ACD)} DZD`)],
      [T('* Total : '), T(`${group(billet)} DZD`, true), T(en ? ' (ACD fee included)' : ' (Frais ACD inclus)')],
      [T('')], [T(eq)], [T('')],
      [T(en ? 'Conditions:' : 'Conditions :')],
      [T(en ? '* ACD fees are non-refundable.' : '* Les frais ACD ne sont pas remboursables.')],
      [T(en ? '* A passport scan is required to confirm the booking.' : '* Le scan du passeport est obligatoire pour confirmer la réservation.')],
      [T('')], [T(eq)], [T('')],
      [T(en ? 'Best regards.' : 'Cordialement.')],
    ]);
    Object.assign(res, { acd: true, euro, acdDzd, rate, official, billet });
    return res;
  }

  // PNR sécurisé : on demande le PNR avec le bureau de l'agence
  function isSecured(raw) { return /\bSECURED\s+PNR\b/i.test(norm(raw)); }
  function buildSecured(lang) {
    return finish('secured', [[T(lang === 'en' ? 'Please share the PNR RP/CZLR9210N/ALL' : 'Merci de nous partager le PNR RP/CZLR9210N/ALL')]]);
  }

  // SSR WCHR : confirmée (HK) ou pas encore
  function parseWchr(raw) {
    const ls = norm(raw).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!ls.length || ls.length > 4) return null;
    const out = [];
    for (const l of ls) {
      const m = l.match(/^(?:\d+\s+)?SSR\s+WCH[RSC]\s+[A-Z0-9]{2}\s+([A-Z]{2})\d*/);
      if (!m) return null;
      out.push({ line: l, st: m[1] });
    }
    return out;
  }
  function buildWchr(raw, lang) {
    const w = parseWchr(raw);
    if (!w) return { ok: false, kind: 'wchr' };
    const en = lang === 'en';
    return finish('wchr', w.map((x) => [T(x.st === 'HK'
      ? (en ? 'Assistance added and confirmed : ' : 'Assistance ajoutée et confirmée : ')
      : (en ? 'Assistance added but not yet confirmed by the airline : ' : 'Assistance ajoutée mais pas encore confirmée par la compagnie : ')), T(x.line, true)]));
  }

  function parseOpc(raw) {
    if (/^\s*\d*\s*FA\s+(?:PAX\s+)?\d{3}-?\d{10}/m.test(norm(raw))) return null;   // billet déjà émis : la réservation ne peut plus expirer
    const h = norm(raw).match(/\bSSR\s+OTHS\b.*?\bBY\s+(\d{2})([A-Z]{3})\s+(\d{2})\s?(\d{2})\b/);
    if (h && MONTHS[h[2]] && Number(h[3]) < 24 && Number(h[4]) < 60) return { dd: h[1], mon: h[2], time: h[3] + h[4] };
    // « PNR WILL BE CANX IF NOT ISSUED BEFORE 21DEC26 AT 11H31 GMT » : toute date suivie d'une heure est un délai OPC
    const g = norm(raw).match(/\b(\d{1,2})([A-Z]{3})(?:\d{2})?\s*(?:AT|@|A)?\s*(\d{1,2})\s*[H:]\s*(\d{2})\b(?:\s*(GMT|UTC|Z|LT))?/);
    if (g && MONTHS[g[2]] && Number(g[3]) < 24 && Number(g[4]) < 60) {
      return { dd: g[1].padStart(2, '0'), mon: g[2], time: g[3].padStart(2, '0') + g[4], tz: g[5] && g[5] !== 'LT' ? g[5] : '' };
    }
    const a = norm(raw).match(/\bSSR\s+ADTK\b.*?\bBY\s+(\d{2})([A-Z]{3})\s+(\d{4})\b/);
    if (a && MONTHS[a[2]] && Number(a[3].slice(0, 2)) < 24 && Number(a[3].slice(2)) < 60) return { dd: a[1], mon: a[2], time: a[3], plain: true };
    const m = norm(raw).match(/(?:OPC\s*-\s*)?(\d{2})([A-Z]{3}):(\d{4})\b/);
    if (!m || !MONTHS[m[2]]) return null;
    const hh = Number(m[3].slice(0, 2)), mm = Number(m[3].slice(2));
    if (hh > 23 || mm > 59) return null;
    return { dd: m[1], mon: m[2], time: m[3] };
  }

  function buildOpc(raw, lang) {
    const o = parseOpc(raw);
    if (!o) return { ok: false, kind: 'opc' };
    const en = lang === 'en';
    if (o.plain) return finish('opc', [[T(en
      ? `The deadline to confirm the reservation is ${enDate(o.dd, o.mon)} at ${timeTxt(true, o.time)} (OPC).`
      : `Le dernier délai pour confirmer la réservation est le ${frDate(o.dd, o.mon)} à ${frTime(o.time)} (OPC).`)]]);
    const tz = o.tz ? ` ${o.tz}` : '';
    return finish('opc', [[T(en
      ? `Hello , The deadline to confirm the reservation is ${enDate(o.dd, o.mon)} at ${timeTxt(true, o.time)}${tz} (OPC).`
      : `Bonjour , Le dernier délai pour confirmer la réservation est le ${frDate(o.dd, o.mon)} à ${frTime(o.time)}${tz} (OPC).`)]]);
  }

  function finish(kind, lines) {
    const plain = lines.map((l) => l.map((x) => x.t).join('')).join('\n');
    const html =
      `<div style="font-family:Consolas,'Courier New',monospace;font-size:13px;line-height:1.45">` +
      lines.map((l) => l.map((x) => (x.b ? `<b>${spaced(x.t)}</b>` : spaced(x.t))).join('')).join('<br>') +
      `</div>`;
    return { ok: true, kind, plain, html, lines };
  }

  /* type de texte Amadeus reconnu */
  function kindRaw(raw) {
    if (parseTqt(raw)) return 'tqt';
    if (isSecured(raw)) return 'secured';
    if (parseWchr(raw)) return 'wchr';
    if (hasPricing(raw)) return 'pricing';
    if (parseRefund(raw)) return 'refund';
    if (parseTicket(raw)) return 'ticket';
    if (parseAvail(raw)) return 'avail';
    if (parseFare(raw)) return 'fare';
    if (parseSchedule(raw)) return 'schedule';
    if (isExpired(raw)) return 'expired';
    if (parseOpc(raw)) return 'opc';
    if (hasPnr(raw)) return 'pnr';
    return null;
  }


  // le patron peut désactiver un mode ; ses règles personnalisées passent avant les modes intégrés
  function kind(raw) {
    if (CUSTOM.length && matchCustom(raw)) return 'custom';
    const k = kindRaw(raw);
    return k && DISABLED.indexOf(k) >= 0 ? null : k;
  }

  /* ---------- réglages centraux (fichier amadeus-config.json hébergé par le manager) ---------- */
  const NUM_KEYS = {
    feeNational: [(v) => (FEE_NATIONAL = v)], feeInternational: [(v) => (FEE_INTERNATIONAL = v)],
    feeExchange: [(v) => (FEE_EXCHANGE = v)], feeAcd: [(v) => (FEE_ACD = v)],
    acdRate: [(v) => (ACD_RATE = v)], acdOfficial: [(v) => (ACD_OFFICIAL = v)],
    acdMinTotal: [(v) => (ACD_MIN_TOTAL = v)], acdStep: [(v) => (ACD_STEP = v)],
    tndRate: [(v) => (TND_RATE = v)], tndRateGouraya: [(v) => (TND_RATE_GOURAYA = v)],
    tndFarePct: [(v) => (TND_FARE_PCT = v)], tndFarePctGouraya: [(v) => (TND_FARE_PCT_GOURAYA = v)],
    refundCarrier: [(v) => (FEE_REFUND_CARRIER = v)], refundDz: [(v) => (FEE_REFUND_DZ = v)],
    refundV5: [(v) => (FEE_REFUND_V5 = v)], refundOpen: [(v) => (FEE_REFUND_OPEN = v)],
    refundNoShow: [(v) => (FEE_REFUND_NOSHOW = v)], refundSf: [(v) => (FEE_REFUND_SF = v)],
    noShowHours: [(v) => (NOSHOW_HOURS = v)],
  };
  const DEFAULT_LISTS = { domestic: DOMESTIC, acdDest: ACD_DEST };
  const DEFAULT_NUMS = {
    feeNational: FEE_NATIONAL, feeInternational: FEE_INTERNATIONAL, feeExchange: FEE_EXCHANGE, feeAcd: FEE_ACD,
    acdRate: ACD_RATE, acdOfficial: ACD_OFFICIAL, acdMinTotal: ACD_MIN_TOTAL, acdStep: ACD_STEP,
    tndRate: TND_RATE, tndRateGouraya: TND_RATE_GOURAYA, tndFarePct: TND_FARE_PCT, tndFarePctGouraya: TND_FARE_PCT_GOURAYA,
    refundCarrier: FEE_REFUND_CARRIER, refundDz: FEE_REFUND_DZ, refundV5: FEE_REFUND_V5, refundOpen: FEE_REFUND_OPEN,
    refundNoShow: FEE_REFUND_NOSHOW, refundSf: FEE_REFUND_SF, noShowHours: NOSHOW_HOURS,
  };
  let PHRASES = { fr: [], en: [] };
  let CUSTOM = [], DISABLED = [], NOTICE = '';
  const KINDS = ['pricing', 'refund', 'ticket', 'avail', 'fare', 'schedule', 'expired', 'opc', 'tqt', 'secured', 'wchr'];
  let CFG_VERSION = null;

  function validateConfig(cfg) {
    if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) return 'fichier invalide';
    if (cfg.version != null && !(typeof cfg.version === 'number' || typeof cfg.version === 'string')) return 'version invalide';
    const n = cfg.numbers || {};
    if (typeof n !== 'object') return 'numbers invalide';
    for (const k of Object.keys(n)) {
      if (!NUM_KEYS[k]) continue;
      if (typeof n[k] !== 'number' || !isFinite(n[k]) || n[k] < 0) return `valeur invalide : ${k}`;
    }
    const L = cfg.lists || {};
    for (const k of ['acdDestinations', 'algerianAirports']) {
      if (L[k] == null) continue;
      if (!Array.isArray(L[k]) || !L[k].length || !L[k].every((c) => typeof c === 'string' && /^[A-Z0-9]{3}$/.test(c))) return `liste invalide : ${k}`;
    }
    const P = cfg.phrases || {};
    for (const lg of ['fr', 'en']) {
      if (P[lg] == null) continue;
      if (typeof P[lg] !== 'object' || Array.isArray(P[lg])) return `phrases invalides : ${lg}`;
      if (!Object.keys(P[lg]).every((k) => k && typeof P[lg][k] === 'string')) return `phrases invalides : ${lg}`;
    }
    if (cfg.disabled != null && (!Array.isArray(cfg.disabled) || !cfg.disabled.every((k) => KINDS.indexOf(k) >= 0))) return 'modes désactivés invalides';
    if (cfg.notice != null && (typeof cfg.notice !== 'string' || cfg.notice.length > 300)) return 'avis invalide';
    if (cfg.custom != null) {
      if (!Array.isArray(cfg.custom) || cfg.custom.length > 100) return 'règles personnalisées invalides';
      for (const r of cfg.custom) {
        if (!r || typeof r !== 'object' || typeof r.id !== 'string' || typeof r.fr !== 'string' || r.fr.length > 3000) return 'règle invalide';
        if (r.en != null && (typeof r.en !== 'string' || r.en.length > 3000)) return `règle ${r.id} : texte anglais invalide`;
        if (r.contains != null && (!Array.isArray(r.contains) || !r.contains.every((x) => typeof x === 'string' && x))) return `règle ${r.id} : contains invalide`;
        if (r.regex == null && !(r.contains && r.contains.length)) return `règle ${r.id} : ajoutez contains ou regex`;
        const res = [r.regex].concat(Object.values(r.extract || {})).filter((x) => x != null);
        for (const x of res) { if (typeof x !== 'string' || x.length > 300) return `règle ${r.id} : regex trop longue`; try { new RegExp(x, 'i'); } catch (_) { return `règle ${r.id} : regex invalide`; } }
        if (r.extract != null && (typeof r.extract !== 'object' || Array.isArray(r.extract))) return `règle ${r.id} : extract invalide`;
      }
    }
    return null;
  }

  // règles personnalisées du patron : texte reconnu + valeurs extraites + phrase à générer
  function matchCustom(raw) {
    const t = norm(raw), up = t.toUpperCase();
    for (const r of CUSTOM) {
      try {
        if (r.contains && !r.contains.every((x) => up.indexOf(x.toUpperCase()) >= 0)) continue;
        if (r.regex && !new RegExp(r.regex, 'i').test(t)) continue;
        const vars = {};
        let ok = true;
        for (const k of Object.keys(r.extract || {})) {
          const m = t.match(new RegExp(r.extract[k], 'i'));
          if (!m) { ok = false; break; }
          vars[k] = (m[1] != null ? m[1] : m[0]).trim();
        }
        if (ok) return { rule: r, vars };
      } catch (_) { /* règle ignorée */ }
    }
    return null;
  }

  function buildCustom(raw, opts) {
    const m = matchCustom(raw);
    if (!m) return { ok: false, kind: 'custom' };
    const en = opts && opts.lang === 'en';
    const tpl = en && m.rule.en ? m.rule.en : m.rule.fr;
    const fill = tpl.replace(/\{(\w+)(?:\|(\w+))?\}/g, (_, k, f) => {
      const v = m.vars[k] != null ? m.vars[k] : '';
      if (f === 'upper') return v.toUpperCase();
      if (f === 'date') { const d = v.match(/^(\d{1,2})\s*([A-Za-z]{3})/); return d && MONTHS[d[2].toUpperCase()] ? (en ? enDate(d[1], d[2].toUpperCase()) : frDate(d[1], d[2].toUpperCase())) : v; }
      if (f === 'time') { const d = v.match(/^(\d{2})\s?(\d{2})$/); return d ? (en ? `${d[1]}:${d[2]}` : `${d[1]}h${d[2]}`) : v; }
      return v;
    });
    const res = finish('custom', fill.split('\n').map((l) => [T(l)]));
    res.rule = m.rule.id;
    return res;
  }

  // applique les réglages ; null/undefined = retour aux valeurs intégrées
  function setConfig(cfg) {
    if (cfg) { const err = validateConfig(cfg); if (err) return { ok: false, error: err }; }
    Object.keys(NUM_KEYS).forEach((k) => NUM_KEYS[k][0](DEFAULT_NUMS[k]));
    DOMESTIC = DEFAULT_LISTS.domestic; ACD_DEST = DEFAULT_LISTS.acdDest;
    PHRASES = { fr: [], en: [] };
    CUSTOM = []; DISABLED = []; NOTICE = '';
    CFG_VERSION = null;
    if (!cfg) return { ok: true, version: null };
    const n = cfg.numbers || {};
    Object.keys(n).forEach((k) => { if (NUM_KEYS[k]) NUM_KEYS[k][0](n[k]); });
    const L = cfg.lists || {};
    if (L.acdDestinations) ACD_DEST = new Set(L.acdDestinations);
    if (L.algerianAirports) DOMESTIC = new Set(L.algerianAirports);
    const P = cfg.phrases || {};
    ['fr', 'en'].forEach((lg) => { PHRASES[lg] = Object.keys(P[lg] || {}).map((k) => [k, P[lg][k]]); });
    CUSTOM = cfg.custom || []; DISABLED = cfg.disabled || []; NOTICE = cfg.notice || '';
    CFG_VERSION = cfg.version != null ? cfg.version : null;
    return { ok: true, version: CFG_VERSION };
  }

  function exportDefaults() {
    return {
      version: 1,
      numbers: Object.assign({}, DEFAULT_NUMS),
      lists: { acdDestinations: Array.from(DEFAULT_LISTS.acdDest), algerianAirports: Array.from(DEFAULT_LISTS.domestic) },
      phrases: { fr: {}, en: {} },
      disabled: [],
      custom: [],
      notice: '',
    };
  }

  // remplacement de phrases (config.phrases) sur le message final
  function applyPhrases(res, lang) {
    const list = PHRASES[lang === 'en' ? 'en' : 'fr'];
    if (!res || !res.ok || !res.lines || !list.length) return res;
    res.lines.forEach((l) => l.forEach((x) => { list.forEach((p) => { if (x.t.indexOf(p[0]) >= 0) x.t = x.t.split(p[0]).join(p[1]); }); }));
    res.plain = res.lines.map((l) => l.map((x) => x.t).join('')).join('\n');
    res.html = `<div style="font-family:Consolas,'Courier New',monospace;font-size:13px;line-height:1.45">` +
      res.lines.map((l) => l.map((x) => (x.b ? `<b>${spaced(x.t)}</b>` : spaced(x.t))).join('')).join('<br>') + `</div>`;
    return res;
  }

  function buildAny(raw, opts, fallbackPnr) {
    return applyPhrases(buildAnyRaw(raw, opts, fallbackPnr), opts && opts.lang);
  }

  function buildAnyRaw(raw, opts, fallbackPnr) {
    const k = kind(raw);
    if (k === 'pricing') {
      const m = !(opts && opts.pricing) ? buildMulti(raw, opts || {}, fallbackPnr) : null;
      if (m) return m;
      const r = build(raw, opts, fallbackPnr); r.kind = 'pricing'; return r;
    }
    if (k === 'refund') return buildRefund(raw, opts);
    if (k === 'ticket') return buildTicket(raw, opts && opts.lang, opts);
    if (k === 'opc') return buildOpc(raw, opts && opts.lang);
    if (k === 'avail') return buildAvail(raw, opts && opts.lang, opts);
    if (k === 'fare') return buildFare(raw, opts && opts.lang, opts);
    if (k === 'custom') return buildCustom(raw, opts);
    if (k === 'tqt') return buildTqt(raw, opts || {});
    if (k === 'secured') return buildSecured(opts && opts.lang);
    if (k === 'wchr') return buildWchr(raw, opts && opts.lang);
    if (k === 'schedule') return buildSchedule(raw, opts && opts.lang);
    if (k === 'expired') return buildExpired(opts && opts.lang);
    return { ok: false, kind: k };
  }

  const api = {
    build, buildAny, buildFare, buildSchedule, parseFare, parseSchedule, kind, parsePricing, extractPnr, parseTable, hasPricing, hasPnr, pricingSig, condense, findCmd, parseSegSel,
    fmt, group, SEP, setConfig, validateConfig, exportDefaults, parseTicket, parseRefund,
  };
  ['FEE_NATIONAL','FEE_INTERNATIONAL','FEE_EXCHANGE','FEE_ACD','ACD_RATE','ACD_OFFICIAL','ACD_STEP','ACD_MIN_TOTAL','TND_RATE','TND_RATE_GOURAYA'].forEach((k) => {
    Object.defineProperty(api, k, { enumerable: true, get: () => ({ FEE_NATIONAL, FEE_INTERNATIONAL, FEE_EXCHANGE, FEE_ACD, ACD_RATE, ACD_OFFICIAL, ACD_STEP, ACD_MIN_TOTAL, TND_RATE, TND_RATE_GOURAYA })[k] });
  });
  Object.defineProperty(api, 'notice', { enumerable: true, get: () => NOTICE });
  Object.defineProperty(api, 'configVersion', { enumerable: true, get: () => CFG_VERSION });
  Object.defineProperty(api, 'DOMESTIC', { enumerable: true, get: () => DOMESTIC });
  root.AmadeusCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
