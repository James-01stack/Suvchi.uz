const app = {
    currentScreen: 'splash-screen',
    navigationHistory: [],
    isAuthenticated: false,
    mapInstance: null,
    mapLayerGroup: null,

    allRegionsColors: [],
    salinityChartInstance: null,
    allRegionsChartInstance: null,

    canalsData: [
        { name: "Katta Farg'ona kanali", coords: [[41.0, 71.5], [40.8, 71.2], [40.5, 71.0]], waterLevel: "65 m³/s", condition: "good" },
        { name: "Amu-Buxoro mashina kanali", coords: [[39.5, 63.5], [39.7, 64.0], [39.8, 64.5]], waterLevel: "42 m³/s", condition: "medium" },
        { name: "Janubiy Mirzacho'l kanali", coords: [[40.2, 68.5], [40.4, 68.2], [40.6, 68.0]], waterLevel: "18 m³/s", condition: "poor" },
        { name: "Zang kanali", coords: [[37.5, 67.2], [37.7, 67.5]], waterLevel: "25 m³/s", condition: "good" },
        { name: "Qarshi magistral kanali", coords: [[38.5, 65.2], [38.8, 65.8]], waterLevel: "110 m³/s", condition: "medium" },
        { name: "Do'stlik kanali", coords: [[40.8, 68.5], [41.0, 68.7]], waterLevel: "7 m³/s", condition: "poor" },
        { name: "Toshkent kanali", coords: [[41.2, 69.1], [41.4, 69.4]], waterLevel: "32 m³/s", condition: "good" }
    ],

    allSchedules: [],
    selectedRegion: 'all',
    selectedDistrict: 'all',
    currentCalDate: new Date(),
    selectedScheduleDate: new Date(),
    
    // Geographical Mock DB Engine
    mapData: [],
    currentMapType: 'canals',
    
    generateMapData() {
        const regionCoordinates = {
            "Andijon viloyati": [40.7821, 72.3442],
            "Buxoro viloyati": [39.7747, 64.4286],
            "Farg'ona viloyati": [40.3864, 71.8253],
            "Jizzax viloyati": [40.1158, 67.8422],
            "Xorazm viloyati": [41.5500, 60.6333],
            "Namangan viloyati": [40.9983, 71.6726],
            "Navoiy viloyati": [40.1039, 65.3725],
            "Qashqadaryo viloyati": [38.8606, 65.7891],
            "Qoraqalpog'iston Res.": [43.0000, 59.0000],
            "Samarqand viloyati": [39.6542, 66.9597],
            "Sirdaryo viloyati": [40.4897, 68.7842],
            "Surxondaryo viloyati": [37.9405, 67.5709],
            "Toshkent viloyati": [41.2995, 69.2401],
            "Toshkent shahri": [41.3111, 69.2797]
        };

        const canalsList = ["Asosiy tizim", "Chap qirg'oq tarmog'i", "O'ng qirg'oq markaz", "Markaziy oqim", "Janubiy taqsimlagich", "Ekin o'zani"];
        
        this.mapData = [];
        
        Object.keys(this.uzbRegionsDb).forEach(regName => {
            const center = regionCoordinates[regName] || [41.2995, 69.2401];
            const districts = this.uzbRegionsDb[regName];

            const regionObj = {
                region: regName,
                coords: center,
                districts: []
            };
            
            districts.forEach(distName => {
                const isWest = regName.includes('Qoraqal') || regName.includes('Navoiy') || regName.includes('Buxoro');
                const spread = isWest ? 1.7 : 0.6; // Wider spread for massive western regions
                const dLat = center[0] + (Math.random() - 0.5) * spread;
                const dLng = center[1] + (Math.random() - 0.5) * spread;
                
                const salinityRand = Math.random();
                let salinity = 'medium';
                if(salinityRand > 0.7) salinity = 'high';
                else if(salinityRand < 0.3) salinity = 'low';

                const districtObj = {
                    district: distName,
                    coords: [dLat, dLng],
                    salinity: salinity,
                    canals: []
                };

                const canalCount = Math.floor(Math.random() * 2) + 1;
                for(let i=0; i<canalCount; i++) {
                    const waterRand = Math.random();
                    let waterLevel = 'medium', flow = 'normal';
                    if(waterRand > 0.7) { waterLevel = 'high'; flow = 'normal'; }
                    else if(waterRand < 0.3) { waterLevel = 'low'; flow = 'critical'; }
                    else { waterLevel = 'medium'; flow = 'reduced'; }

                    const cLat2 = dLat + (Math.random() - 0.5) * 0.15;
                    const cLng2 = dLng + (Math.random() - 0.5) * 0.15;

                    districtObj.canals.push({
                        canalName: `${distName} tarmog'i - ${canalsList[Math.floor(Math.random()*canalsList.length)]}`,
                        coords: [[dLat, dLng], [cLat2, cLng2]],
                        waterLevel: waterLevel,
                        flowCondition: flow
                    });
                }
                regionObj.districts.push(districtObj);
            });
            this.mapData.push(regionObj);
        });
    },

    uzbRegionsDb: {
        "Andijon viloyati": ["Andijon tumani", "Asaka tumani", "Baliqchi tumani", "Bo'ston tumani", "Buloqboshi tumani", "Izboskan tumani", "Jalaquduq tumani", "Marhamat tumani", "Oltinko'l tumani", "Paxtaobod tumani", "Qo'rg'ontepa tumani", "Shahrixon tumani", "Ulug'nor tumani", "Xo'jaobod tumani", "Andijon shahri", "Xonabod shahri"],
        "Buxoro viloyati": ["Buxoro tumani", "Vobkent tumani", "G'ijduvon tumani", "Jondor tumani", "Kogon tumani", "Olot tumani", "Peshku tumani", "Romitan tumani", "Shofirkon tumani", "Qorovulbozor tumani", "Qorako'l tumani", "Buxoro shahri", "Kogon shahri"],
        "Farg'ona viloyati": ["Oltiariq tumani", "Bag'dod tumani", "Beshariq tumani", "Buvayda tumani", "Dang'ara tumani", "Yozyovon tumani", "Quva tumani", "Qo'shtepa tumani", "Rishton tumani", "So'x tumani", "Toshloq tumani", "Uchko'prik tumani", "O'zbekiston tumani", "Farg'ona tumani", "Furqat tumani", "Farg'ona shahri", "Marg'ilon shahri", "Qo'qon shahri", "Quvasoy shahri"],
        "Jizzax viloyati": ["Arnasoy tumani", "Baxmal tumani", "G'allaorol tumani", "Sharof Rashidov tumani", "Do'stlik tumani", "Zomin tumani", "Zarbdor tumani", "Zafarobod tumani", "Mirzacho'l tumani", "Paxtakor tumani", "Forish tumani", "Yangiobod tumani", "Jizzax shahri"],
        "Namangan viloyati": ["Kosonsoy tumani", "Mingbuloq tumani", "Namangan tumani", "Norin tumani", "Pop tumani", "To'raqo'rg'on tumani", "Uychi tumani", "Uchqo'rg'on tumani", "Chortoq tumani", "Chust tumani", "Yangiqo'rg'on tumani", "Namangan shahri"],
        "Navoiy viloyati": ["Karmana tumani", "Qiziltepa tumani", "Xatirchi tumani", "Navbahor tumani", "Nurota tumani", "Konimex tumani", "Tomdi tumani", "Uchquduq tumani", "Navoiy shahri", "Zarafshon shahri", "G'ozg'on shahri"],
        "Qashqadaryo viloyati": ["G'uzor tumani", "Dehqonobod tumani", "Qamashi tumani", "Qarshi tumani", "Koson tumani", "Kitob tumani", "Mirishkor tumani", "Muborak tumani", "Nishon tumani", "Kasbi tumani", "Chiroqchi tumani", "Ko'kdala tumani", "Shahrisabz tumani", "Yakkabog' tumani", "Qarshi shahri", "Shahrisabz shahri"],
        "Qoraqalpog'iston Respublikasi": ["Amudaryo tumani", "Beruniy tumani", "Kegeyli tumani", "Qanliko'l tumani", "Qorao'zak tumani", "Qo'ng'irot tumani", "Mo'ynoq tumani", "Nukus tumani", "Taxiatosh tumani", "Taxtako'pir tumani", "To'rtko'l tumani", "Xo'jayli tumani", "Chimboy tumani", "Shumanay tumani", "Ellikqal'a tumani", "Bo'zatov tumani", "Nukus shahri"],
        "Samarqand viloyati": ["Bulung'ur tumani", "Jomboy tumani", "Ishtixon tumani", "Kattaqo'rg'on tumani", "Narpay tumani", "Nurobod tumani", "Oqdaryo tumani", "Paxtachi tumani", "Payariq tumani", "Pastdarg'om tumani", "Qo'shrabot tumani", "Samarqand tumani", "Toyloq tumani", "Urgut tumani", "Samarqand shahri", "Kattaqo'rg'on shahri"],
        "Sirdaryo viloyati": ["Boyovut tumani", "Guliston tumani", "Mirzaobod tumani", "Oqoltin tumani", "Sardoba tumani", "Sayxunobod tumani", "Sirdaryo tumani", "Xovos tumani", "Guliston shahri", "Yangiyer shahri", "Shirin shahri"],
        "Surxondaryo viloyati": ["Angor tumani", "Bandixon tumani", "Boysun tumani", "Denov tumani", "Jarqo'rg'on tumani", "Qiziriq tumani", "Qumqo'rg'on tumani", "Muzrabot tumani", "Oltinsoy tumani", "Sariosiyo tumani", "Termiz tumani", "Uzun tumani", "Sherobod tumani", "Sho'rchi tumani", "Termiz shahri"],
        "Toshkent viloyati": ["Bekobod tumani", "Bo'stonliq tumani", "Buka tumani", "Quyichirchiq tumani", "Zangiota tumani", "Yuqorichirchiq tumani", "Qibray tumani", "Parkent tumani", "Piskent tumani", "O'rtachirchiq tumani", "Chinoz tumani", "Yangiyo'l tumani", "Toshkent tumani", "Oqqo'rg'on tumani", "Ohangaron tumani", "Angren shahri", "Bekobod shahri", "Olmaliq shahri", "Ohangaron shahri", "Chirchiq shahri", "Yangiyo'l shahri", "Nurafshon shahri"],
        "Xorazm viloyati": ["Bog'ot tumani", "Gurlan tumani", "Qo'shko'pir tumani", "Urganch tumani", "Xazorasp tumani", "Xonqa tumani", "Xiva tumani", "Shovot tumani", "Yangiariq tumani", "Yangibozor tumani", "Tuproqqal'a tumani", "Urganch shahri", "Xiva shahri"]
    },

    generatePopulateFilters() {
        // Obsolete function since filter options are now dynamically handled in bottom sheet
    },

    openLocationSheet() {
        this.loc_view = 'region';
        this.renderLocationSheet();
        document.getElementById('location-sheet').classList.add('open');
    },

    closeLocationSheet() {
        document.getElementById('location-sheet').classList.remove('open');
    },

    locGoBack() {
        if (this.loc_view === 'farmer') {
            this.loc_view = 'district';
        } else if (this.loc_view === 'district') {
            this.loc_view = 'region';
        }
        this.renderLocationSheet();
    },

    generateFarmersForDistrict(districtName) {
        const firstNames = ["Rustam", "Alisher", "Bekzod", "Odil", "G'ayrat", "Murod", "Sardor", "Jahongir", "Dilshod", "Aziz", "Shavkat", "Oybek", "Jamshid", "Umid", "Farhod"];
        const lastNames = ["Rustamov", "To'rayev", "Qodirov", "Eshmatov", "Yo'ldoshev", "Olimov", "Nematov", "Karimov", "Maxmudov", "Abdullayev", "Xalilov", "Tolipov"];
        const canalsPool = ["Asosiy O'zan", "O'ng qirg'oq tarmoq", "Chap qirg'oq tarmoq", "Markaziy Aryq", "Qishloq taqsimotingiz", "Yuqori ta'minot kanali", "Oqtepa kanali", "Yangiariq kanali"];

        let count = 10 + (districtName.length % 11);
        const farmers = [];
        for(let i=0; i<count; i++) {
            farmers.push({
                name: `${lastNames[(i + districtName.length) % lastNames.length]} ${firstNames[(i*2) % firstNames.length]}`,
                canal: districtName.replace(' tumani', '').replace(' shahri', '') + " " + canalsPool[i % canalsPool.length]
            });
        }
        return farmers;
    },

    renderLocationSheet() {
        const title = document.getElementById('loc-sheet-title');
        const content = document.getElementById('loc-sheet-content');
        const backBtn = document.getElementById('loc-back-btn');

        content.innerHTML = '';

        if (this.loc_view === 'region') {
            title.textContent = 'Viloyatni tanlang';
            backBtn.style.display = 'none';

            let barcha = document.createElement('div');
            barcha.className = `loc-item ${this.selectedRegion === 'all' ? 'active' : ''}`;
            barcha.innerHTML = `<span>Barcha hududlar</span> ${this.selectedRegion === 'all' ? "<i class='bx bx-check' style='font-size:1.4rem'></i>" : ""}`;
            barcha.onclick = () => {
                this.selectedRegion = 'all';
                this.selectedDistrict = 'all';
                this.updateDisplayRegionText();
                this.closeLocationSheet();
                this.renderCalendarMonth();
            };
            content.appendChild(barcha);

            Object.keys(this.uzbRegionsDb).forEach(reg => {
                let div = document.createElement('div');
                div.className = `loc-item ${this.selectedRegion === reg ? 'active' : ''}`;
                div.innerHTML = `<span>${reg}</span> <i class='bx bx-chevron-right' style='color:var(--text-sec); font-size:1.2rem'></i>`;
                div.onclick = () => {
                    this.loc_view = 'district';
                    this.loc_temp_region = reg;
                    this.renderLocationSheet();
                };
                content.appendChild(div);
            });
        } else if (this.loc_view === 'district') {
            title.textContent = this.loc_temp_region;
            backBtn.style.display = 'block';

            let barcha = document.createElement('div');
            barcha.className = `loc-item ${this.selectedRegion === this.loc_temp_region && this.selectedDistrict === 'all' ? 'active' : ''}`;
            barcha.innerHTML = `<span>Barcha tumanlar</span> ${this.selectedRegion === this.loc_temp_region && this.selectedDistrict === 'all' ? "<i class='bx bx-check' style='font-size:1.4rem'></i>" : ""}`;
            barcha.onclick = () => {
                this.selectedRegion = this.loc_temp_region;
                this.selectedDistrict = 'all';
                this.updateDisplayRegionText();
                this.closeLocationSheet();
                this.renderCalendarMonth();
            };
            content.appendChild(barcha);

            const districts = this.uzbRegionsDb[this.loc_temp_region];
            districts.forEach(d => {
                let div = document.createElement('div');
                div.className = `loc-item ${this.selectedRegion === this.loc_temp_region && this.selectedDistrict === d ? 'active' : ''}`;
                div.innerHTML = `<span>${d}</span> <i class='bx bx-chevron-right' style='color:var(--text-sec); font-size:1.2rem'></i>`;
                div.onclick = () => {
                    this.loc_view = 'farmer';
                    this.loc_temp_district = d;
                    this.renderLocationSheet();
                };
                content.appendChild(div);
            });
        } else if (this.loc_view === 'farmer') {
            title.textContent = this.loc_temp_district + " fermerlari";
            backBtn.style.display = 'block';
            
            let barcha = document.createElement('div');
            barcha.className = `loc-item`;
            barcha.innerHTML = `<span>Barcha fermerlar</span>`;
            barcha.onclick = () => {
                this.selectedRegion = this.loc_temp_region;
                this.selectedDistrict = this.loc_temp_district;
                this.selectedFarmer = 'all';
                this.updateDisplayRegionText();
                this.closeLocationSheet();
                this.renderCalendarMonth();
            };
            content.appendChild(barcha);

            const farmers = this.generateFarmersForDistrict(this.loc_temp_district);
            farmers.forEach(f => {
                let div = document.createElement('div');
                div.className = `loc-item`;
                div.style.flexDirection = 'column';
                div.style.alignItems = 'flex-start';
                div.style.gap = '6px';
                div.innerHTML = `
                    <div style="font-weight:600; color:var(--text-main); font-size:1rem;">${f.name}</div>
                    <div style="font-size:0.85rem; color:var(--text-sec);"><i class='bx bx-water' style="color:var(--primary-blue)"></i> ${f.canal}</div>
                `;
                div.onclick = () => {
                    this.selectedRegion = this.loc_temp_region;
                    this.selectedDistrict = this.loc_temp_district;
                    this.selectedFarmer = f.name;
                    this.updateDisplayRegionText();
                    this.closeLocationSheet();
                    this.renderCalendarMonth();
                };
                content.appendChild(div);
            });
        }
    },

    updateDisplayRegionText() {
        const display = document.getElementById('display-region-text');
        if (this.selectedFarmer && this.selectedFarmer !== 'all') {
            display.textContent = this.selectedFarmer + ' (' + this.selectedDistrict.replace(' tumani', '') + ')';
        } else if (this.selectedDistrict && this.selectedDistrict !== 'all') {
            display.textContent = this.selectedDistrict + ', ' + this.selectedRegion.replace(' viloyati', '').replace(' Respublikasi', '');
        } else if (this.selectedRegion && this.selectedRegion !== 'all') {
            display.textContent = this.selectedRegion;
        } else {
            display.textContent = 'Barcha hududlar';
        }
    },

    generateMockSchedules() {
        const firstNames = ["Rustam", "Alisher", "Bekzod", "Odil", "G'ayrat", "Murod", "Sardor", "Jahongir", "Dilshod", "Aziz", "Shavkat", "Oybek", "Jamshid", "Umid", "Farhod"];
        const lastNames = ["Rustamov", "To'rayev", "Qodirov", "Eshmatov", "Yo'ldoshev", "Olimov", "Nematov", "Karimov", "Maxmudov", "Abdullayev", "Xalilov", "Tolipov"];
        const canalsPool = ["Asosiy O'zan", "O'ng qirg'oq tarmoq", "Chap qirg'oq tarmoq", "Markaziy Aryq", "Qishloq taqsimotingiz", "Yuqori ta'minot kanali"];

        const schedules = [];
        let idCounter = 1;

        Object.keys(this.uzbRegionsDb).forEach(region => {
            const districts = this.uzbRegionsDb[region];
            
            districts.forEach(district => {
                let runningDate = new Date(2026, 0, 1);
                const districtCanal = district + " " + canalsPool[Math.floor(Math.random() * canalsPool.length)];

                for(let i=0; i<365; i++) {
                    const sEpoch = new Date(runningDate.getFullYear(), runningDate.getMonth(), runningDate.getDate()).getTime();
                    const eEpoch = new Date(runningDate.getFullYear(), runningDate.getMonth(), runningDate.getDate() + 1).getTime();
                    
                    schedules.push({
                        id: String(idCounter++),
                        region: region,
                        district: district,
                        farmer: `${lastNames[Math.floor(Math.random() * lastNames.length)]} ${firstNames[Math.floor(Math.random() * firstNames.length)]}`,
                        canal: districtCanal,
                        startEpoch: sEpoch,
                        endEpoch: eEpoch,
                        time: "08:00 - 18:00"
                    });
    
                    schedules.push({
                        id: String(idCounter++),
                        region: region,
                        district: district,
                        farmer: `${lastNames[Math.floor(Math.random() * lastNames.length)]} ${firstNames[Math.floor(Math.random() * firstNames.length)]}`,
                        canal: districtCanal,
                        startEpoch: sEpoch,
                        endEpoch: eEpoch,
                        time: "18:00 - 08:00"
                    });
    
                    runningDate.setDate(runningDate.getDate() + 1);
                }
            });
        });
        
        this.allSchedules = schedules;
    },

    regionsData: [
        { name: "Toshkent viloyati", coords: [41.2995, 69.2401] },
        { name: "Sirdaryo vil.", coords: [40.4897, 68.7842] },
        { name: "Jizzax vil.", coords: [40.1158, 67.8422] },
        { name: "Samarqand vil.", coords: [39.6542, 66.9597] },
        { name: "Navoiy vil.", coords: [40.1039, 65.3725] },
        { name: "Buxoro vil.", coords: [39.7747, 64.4286] },
        { name: "Qashqadaryo vil.", coords: [38.8606, 65.7891] },
        { name: "Surxondaryo vil.", coords: [37.9405, 67.5709] },
        { name: "Farg'ona vil.", coords: [40.3864, 71.8253] },
        { name: "Namangan vil.", coords: [40.9983, 71.6726] },
        { name: "Andijon vil.", coords: [40.7821, 72.3442] },
        { name: "Xorazm vil.", coords: [41.5500, 60.6333] },
        { name: "Qoraqalpog'iston R.", coords: [43.0000, 59.0000] }
    ],

    reservoirData: [
        { name: "Chorvoq suv ombori", region: "Toshkent viloyati", coords: [41.6033, 70.0822], status: "high", percent: 85, lastUpdated: "Bugun, 08:30" },
        { name: "Andijon (Kampirravot) s.o.", region: "Andijon viloyati", coords: [40.8250, 73.1361], status: "medium", percent: 55, lastUpdated: "Bugun, 09:15" },
        { name: "Tuyamuyun s.o.", region: "Xorazm viloyati", coords: [41.2292, 61.3931], status: "low", percent: 28, lastUpdated: "Bugun, 10:00" },
        { name: "Kattaqo'rg'on s.o.", region: "Samarqand viloyati", coords: [39.8806, 66.2736], status: "high", percent: 76, lastUpdated: "Bugun, 07:45" },
        { name: "Chimqo'rg'on s.o.", region: "Qashqadaryo viloyati", coords: [38.9303, 66.8667], status: "medium", percent: 45, lastUpdated: "Kecha, 18:20" },
        { name: "Pachkamar s.o.", region: "Qashqadaryo viloyati", coords: [38.3847, 66.4258], status: "low", percent: 18, lastUpdated: "Bugun, 11:10" },
        { name: "Sardoba s.o.", region: "Sirdaryo viloyati", coords: [40.2333, 68.3167], status: "medium", percent: 62, lastUpdated: "Kecha, 20:00" },
        { name: "Janubiy Surxon s.o.", region: "Surxondaryo viloyati", coords: [38.0805, 67.5819], status: "high", percent: 82, lastUpdated: "Bugun, 09:45" }
    ],
    
    newsData: [
        { title: "Sardoba suv omborida raqamli monitoring tizimi joriy etildi", desc: "Suv sathini onlayn kuzatish va favqulodda vaziyatlarning oldini olish maqsadida vazirlik tomonidan yangi raqamli sun'iy idrok tizimi ishga tushirildi.", link: "https://water.gov.uz/uz" },
        { title: "Andijon va Farg'ona viloyatlarida suv tejovchi texnologiyalar", desc: "Suv xo'jaligi mutaxassislari doirasida Farg'ona vodiysida tomchilatib sug'orish usullari keng joriy etilmoqda va bu fermerlar uchun imtiyozli qilib berildi.", link: "https://water.gov.uz/uz" },
        { title: "Bahorgi va Yozgi ekinlar uchun suv taqsimoti qoidalari e'lon qilindi", desc: "Barcha fermer xo'jaliklari va klasterlar uchun joriy mavsumda suv taqsimoti va limitlari tasdiqlandi. Hujjatlar bilan quyida tanishing.", link: "https://water.gov.uz/uz" }
    ],

    doLogin() {
        const phone = document.getElementById('login-phone').value.replace(/\s+/g, '');
        const pwd = document.getElementById('login-pwd').value;
        const err = document.getElementById('login-error-msg');
        
        if (phone === '+998992104105' && pwd === '3636') {
            err.style.display = 'none';
            this.isAuthenticated = true;
            this.navigateTo('home-screen');
        } else {
            err.style.color = "var(--color-red)";
            err.textContent = "Telefon raqam yoki parol noto‘g‘ri";
            err.style.display = 'block';
        }
    },

    doRegister() {
        const contact = document.getElementById('reg-contact').value;
        const pwd = document.getElementById('reg-pwd').value;
        const pwdConf = document.getElementById('reg-pwd-confirm').value;
        const err = document.getElementById('reg-error-msg');
        
        if(!contact || !pwd) {
            err.style.color = "var(--color-red)";
            err.textContent = "Barcha maydonlarni to'ldiring";
            err.style.display = 'block';
            return;
        }
        if(pwd !== pwdConf) {
            err.style.color = "var(--color-red)";
            err.textContent = "Parollar mos kelmadi";
            err.style.display = 'block';
            return;
        }
        
        err.style.color = "var(--primary-green)";
        err.textContent = "Muvaffaqiyatli ro'yxatdan o'tdingiz!";
        err.style.display = 'block';
        
        setTimeout(() => {
            document.getElementById('login-phone').value = contact;
            document.getElementById('login-pwd').value = pwd;
            err.style.display = 'none';
            this.navigateTo('login-screen');
        }, 1500);
    },

    doLogout() {
        document.getElementById('login-phone').value = '+998';
        document.getElementById('login-pwd').value = '';
        document.getElementById('login-error-msg').style.display = 'none';
        this.isAuthenticated = false;
        this.navigateTo('login-screen');
    },

    init() {
        this.navigateTo('login-screen');

        document.querySelector('.toggle-pwd').addEventListener('click', function() {
            const input = this.previousElementSibling;
            if (input.type === 'password') {
                input.type = 'text';
                this.classList.replace('bx-show', 'bx-hide');
            } else {
                input.type = 'password';
                this.classList.replace('bx-hide', 'bx-show');
            }
        });

        const tabs = document.querySelectorAll('#stats-period-tabs .tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                tabs.forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                this.updateCharts(e.target.dataset.period);
            });
        });

        this.initCharts();
        this.initScheduleCalendar();
        this.renderNews();
    },

    renderNews() {
        const container = document.getElementById('news-list-container');
        if (!container) return;
        container.innerHTML = '';
        this.newsData.forEach(news => {
           const placeholder = `<div style="height:140px; background:var(--primary-blue) center/cover; border-radius:12px; margin-bottom:12px; display:flex; justify-content:center; align-items:center; color:white;"><i class='bx bx-news' style="font-size:3.5rem; opacity:0.15;"></i></div>`;
           container.innerHTML += `
            <div class="news-card" style="background:var(--surface-color); padding:16px; border-radius:var(--border-radius-md); box-shadow:var(--shadow-sm); border: 1px solid rgba(0,0,0,0.03);">
                ${placeholder}
                <h4 style="margin-bottom:8px; color:var(--text-main); line-height:1.3; font-size: 1.05rem;">${news.title}</h4>
                <p style="font-size:0.85rem; color:var(--text-sec); margin-bottom:16px; line-height:1.45;">${news.desc}</p>
                <div style="display:flex; justify-content:flex-end;">
                  <button class="btn btn-outline" style="padding: 8px 20px; border-radius: 8px; font-size: 0.85rem; width:auto; border-color:var(--primary-blue);" onclick="window.open('${news.link}', '_blank')">
                    Batafsil o'qish <i class='bx bx-link-external' style="margin-left: 4px;"></i>
                  </button>
                </div>
            </div>
           `;
        });
    },

    handleImageUpload(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const preview = document.getElementById('profile-img-preview');
                const icon = document.getElementById('profile-cam-icon');
                if (preview) {
                    preview.style.backgroundImage = `url(${e.target.result})`;
                }
                if (icon) {
                    icon.style.display = 'none';
                }
            };
            reader.readAsDataURL(file);
        }
    },

    initScheduleCalendar() {
        if(this.allSchedules.length === 0) {
            this.generateMockSchedules();
        }
        this.currentCalDate = new Date(2026, 0, 1);
        this.selectedScheduleDate = new Date(2026, 0, 1);
        
        this.renderCalendarMonth();
    },

    nextMonth() {
        this.currentCalDate.setMonth(this.currentCalDate.getMonth() + 1);
        this.renderCalendarMonth();
    },

    prevMonth() {
        this.currentCalDate.setMonth(this.currentCalDate.getMonth() - 1);
        this.renderCalendarMonth();
    },

    handleRegionFilterChange() {
        this.selectedRegion = document.getElementById('region-filter').value;
        this.renderCalendarMonth();
        this.renderScheduleList(this.selectedScheduleDate);
    },

    getSchedulesForDate(dateObj) {
        const dEpoch = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate()).getTime();
        return this.allSchedules.filter(s => {
            const matchDate = dEpoch >= s.startEpoch && dEpoch <= s.endEpoch;
            const matchRegion = this.selectedRegion === 'all' || s.region === this.selectedRegion;
            const matchDistrict = this.selectedDistrict === 'all' || s.district === this.selectedDistrict;
            return matchDate && matchRegion && matchDistrict;
        });
    },

    renderCalendarMonth() {
        const year = this.currentCalDate.getFullYear();
        const month = this.currentCalDate.getMonth();
        
        const monthNames = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"];
        const titleEl = document.getElementById('cal-month-year');
        if(titleEl) {
            titleEl.textContent = `${monthNames[month]} ${year}`;
        }
        
        const firstDay = new Date(year, month, 1);
        let startingDay = firstDay.getDay(); 
        startingDay = startingDay === 0 ? 6 : startingDay - 1; 
        
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        const grid = document.getElementById('cal-grid');
        if(!grid) return;
        grid.innerHTML = '';
        
        for (let i = 0; i < startingDay; i++) {
            grid.innerHTML += `<div class="cal-cell empty"></div>`;
        }
        
        for (let i = 1; i <= daysInMonth; i++) {
            const cellDate = new Date(year, month, i);
            const schedulesToday = this.getSchedulesForDate(cellDate);
            
            const hasData = schedulesToday.length > 0;
            const isSelected = this.selectedScheduleDate.getTime() === cellDate.getTime();
            
            const cell = document.createElement('div');
            cell.className = `cal-cell ${hasData ? 'has-data' : ''} ${isSelected ? 'active' : ''}`;
            cell.textContent = i;
            
            cell.onclick = () => {
                this.selectedScheduleDate = cellDate;
                this.renderCalendarMonth(); 
                this.renderScheduleList(cellDate);
            };
            
            grid.appendChild(cell);
        }
        
        this.renderScheduleList(this.selectedScheduleDate);
    },

    renderScheduleList(dateObj) {
        const formatter = new Intl.DateTimeFormat('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' });
        const titleEl = document.getElementById('selected-date-title');
        if (titleEl) {
            titleEl.textContent = formatter.format(dateObj);
        }
    },

    goBack() {
        if (this.navigationHistory.length > 0) {
            const prevScreen = this.navigationHistory.pop();
            this.navigateTo(prevScreen, true);
        } else {
            this.navigateTo('home-screen', true);
        }
    },

    navigateTo(screenId, isBack = false) {
        const publicScreens = ['login-screen', 'register-screen', 'splash-screen'];
        if (!publicScreens.includes(screenId) && !this.isAuthenticated) {
            const err = document.getElementById('login-error-msg');
            if (err) {
                err.style.color = "var(--color-red)";
                err.textContent = "Iltimos, tizimga kiring yoki ro‘yxatdan o‘ting!";
                err.style.display = 'block';
            }
            if (this.currentScreen !== 'login-screen' && this.currentScreen !== 'register-screen') {
                this.navigateTo('login-screen');
            }
            return;
        }

        if (!isBack && this.currentScreen && this.currentScreen !== screenId && !['splash-screen'].includes(this.currentScreen)) {
            // Don't log if we're just switching main bottom nav tabs
            const mainTabs = ['home-screen', 'schedule-screen', 'stats-screen', 'profile-screen', 'map-screen'];
            if (!(mainTabs.includes(this.currentScreen) && mainTabs.includes(screenId))) {
               this.navigationHistory.push(this.currentScreen);
            } else {
               this.navigationHistory = []; // Reset history if navigating across root tabs
            }
        }

        document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
        const targetScreen = document.getElementById(screenId);
        if(targetScreen) targetScreen.classList.add('active');
        this.currentScreen = screenId;

        const bNav = document.querySelector('.bottom-nav');
        if (bNav) {
            const hideSubPages = ['settings-screen', 'language-screen', 'about-screen', 'identification-screen', 'ai-screen', 'ai-response-screen'];
            if (!this.isAuthenticated || hideSubPages.includes(screenId) || publicScreens.includes(screenId)) {
                bNav.style.display = 'none';
            } else {
                bNav.style.display = 'flex';
            }
        }

        if (!publicScreens.includes(screenId) && screenId !== 'map-screen') {
            const items = document.querySelectorAll('.nav-item');
            items.forEach(el => el.classList.remove('active'));
            if (screenId === 'home-screen') items[0].classList.add('active');
            else if (screenId === 'schedule-screen') items[2].classList.add('active');
            else if (screenId === 'stats-screen') items[3].classList.add('active');
            else if (['profile-screen', 'settings-screen', 'about-screen', 'language-screen', 'identification-screen'].includes(screenId)) items[4].classList.add('active');
        }
    },

    openMap(type) {
        this.navigateTo('map-screen');
        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
        document.querySelectorAll('.nav-item')[1].classList.add('active');

        if (!this.mapInstance) {
            this.initMapBase();
        }
        
        if (this.mapData.length === 0) {
            this.generateMapData();
        }

        if (type === 'soil_salinity') {
            this.switchMapLayer('salinity');
        } else if (type === 'reservoirs') {
            this.switchMapLayer('reservoirs');
        } else {
            this.switchMapLayer('canals');
        }
    },

    initMapBase() {
        this.mapInstance = L.map('map-container', {
            zoomControl: false 
        }).setView([41.3775, 64.5853], 5); 

        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; OpenStreetMap'
        }).addTo(this.mapInstance);

        this.mapLayerGroup = L.layerGroup().addTo(this.mapInstance);
    },

    switchMapLayer(type) {
        this.currentMapType = type;
        document.getElementById('toggle-canals').classList.remove('active');
        document.getElementById('toggle-salinity').classList.remove('active');
        const rToggle = document.getElementById('toggle-reservoirs');
        if(rToggle) rToggle.classList.remove('active');
        
        document.getElementById(`toggle-${type}`).classList.add('active');
        
        const legendEl = document.getElementById('map-legend');
        
        if (type === 'canals') {
            legendEl.innerHTML = `
                <div class="legend-item"><div class="color-box bg-green" style="background:var(--color-green);"></div><span>Yaxshi oqim</span></div>
                <div class="legend-item"><div class="color-box bg-yellow" style="background:var(--color-yellow);"></div><span>O'rtacha sathi</span></div>
                <div class="legend-item"><div class="color-box bg-red" style="background:var(--color-red);"></div><span>Kritik (Ta'minot past)</span></div>
            `;
            this.drawCanalsMap();
        } else if (type === 'salinity') {
            legendEl.innerHTML = `
                <div class="legend-item"><div class="color-box bg-green" style="background:var(--color-green);"></div><span>Xavfsiz daraja</span></div>
                <div class="legend-item"><div class="color-box bg-yellow" style="background:var(--color-yellow);"></div><span>O'rtacha xavf</span></div>
                <div class="legend-item"><div class="color-box bg-red" style="background:var(--color-red);"></div><span>Kuchli ta'sir</span></div>
            `;
            this.drawSalinityMap();
        } else if (type === 'reservoirs') {
            legendEl.innerHTML = `
                <div class="legend-item"><div class="color-box bg-green" style="background:var(--color-green);"></div><span>Yaxshi hudud</span></div>
                <div class="legend-item"><div class="color-box bg-yellow" style="background:var(--color-yellow);"></div><span>O'rtacha daraja</span></div>
                <div class="legend-item"><div class="color-box bg-red" style="background:var(--color-red);"></div><span>Past daraja</span></div>
            `;
            this.drawReservoirsMap();
        }
    },

    drawCanalsMap() {
        this.mapLayerGroup.clearLayers();
        setTimeout(() => this.mapInstance.invalidateSize(), 150);

        this.mapData.forEach(region => {
            region.districts.forEach(district => {
                const distNode = L.circleMarker(district.coords, {
                    radius: 5,
                    fillColor: '#919eab',
                    color: '#fff',
                    weight: 1.5,
                    fillOpacity: 0.8
                }).addTo(this.mapLayerGroup);
                
                distNode.bindTooltip(district.district, { direction: 'top', className: 'dist-tooltip' });

                distNode.on('click', () => {
                    this.mapInstance.flyTo(district.coords, 10, { duration: 1 });
                });

                district.canals.forEach(canal => {
                    let color = '#ffc107';
                    if(canal.waterLevel === 'high') color = '#54d62c';
                    else if(canal.waterLevel === 'low') color = '#ff4842';

                    const polyline = L.polyline(canal.coords, {
                        color: color,
                        weight: 4,
                        opacity: 0.9
                    }).addTo(this.mapLayerGroup);

                    polyline.on('click', () => {
                        this.mapInstance.flyTo(canal.coords[0], 11, { duration: 0.8 });
                        this.showCanalDetail(canal, district.district, region.region);
                    });
                });
            });
        });
    },

    drawSalinityMap() {
        this.mapLayerGroup.clearLayers();
        setTimeout(() => this.mapInstance.invalidateSize(), 150);

        this.mapData.forEach(region => {
            region.districts.forEach(district => {
                let color = '#ffc107'; 
                if(district.salinity === 'low') color = '#54d62c';
                else if(district.salinity === 'high') color = '#ff4842';

                const distCircle = L.circle(district.coords, {
                    color: color,
                    fillColor: color,
                    fillOpacity: 0.5,
                    radius: 14000
                }).addTo(this.mapLayerGroup);

                distCircle.on('click', () => {
                    this.mapInstance.flyTo(district.coords, 9, { duration: 1 });
                    this.showSalinityInfo(district.district, region.region, district.salinity);
                });
            });
        });
    },

    drawReservoirsMap() {
        this.mapLayerGroup.clearLayers();
        setTimeout(() => this.mapInstance.invalidateSize(), 150);

        this.reservoirData.forEach(res => {
            let color = '#ffc107'; // yellow
            if(res.status === 'high') color = '#54d62c';
            else if(res.status === 'low') color = '#ff4842';

            const marker = L.circleMarker(res.coords, {
                radius: 10,
                fillColor: color,
                color: '#fff',
                weight: 2,
                fillOpacity: 0.95
            }).addTo(this.mapLayerGroup);

            marker.bindTooltip(res.name, { direction: 'top', className: 'res-tooltip' });

            marker.on('click', () => {
                this.mapInstance.flyTo(res.coords, 9, { duration: 1 });
                this.showReservoirDetail(res);
            });
        });
    },

    showReservoirDetail(res) {
        document.getElementById('sheet-region-name').textContent = res.name;
        
        const statusText = res.status === 'high' ? 'Yaxshi (Yuqori sath)' : (res.status === 'low' ? 'Past daraja (Tanqislik)' : "O'rtacha barqaror");
        
        const content = `
            <div class="sheet-stat"><span class="label">Viloyat:</span> <span class="val">${res.region}</span></div>
            <div class="sheet-stat"><span class="label">To'ldirish darajasi:</span> <span class="val">${res.percent}%</span></div>
            <div class="sheet-stat"><span class="label">Holat:</span> <span class="val">${statusText}</span></div>
            <div class="sheet-stat"><span class="label">So'nggi yangilanish:</span> <span class="val">${res.lastUpdated}</span></div>
            <button class="btn btn-primary" style="margin-top: 15px;"><i class='bx bx-water'></i> Suv taqsimotini boshqarish</button>
        `;
        document.getElementById('sheet-region-content').innerHTML = content;
        document.getElementById('region-info-sheet').classList.add('open');
    },

    showCanalDetail(canalObj, districtName, regionName) {
        document.getElementById('sheet-region-name').textContent = canalObj.canalName;
        
        const wl = canalObj.waterLevel === 'high' ? 'Yuqori sath (Norma)' : (canalObj.waterLevel === 'low' ? 'Juda past (Taqchillik)' : "O'rtacha barqaror");
        const flow = canalObj.flowCondition === 'normal' ? 'Normal uzatish' : (canalObj.flowCondition === 'critical' ? 'Kritik qisqarish holati' : "Qisman kamaygan");
        
        const now = new Date();
        const timeStr = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;

        const content = `
            <div class="sheet-stat"><span class="label">Viloyat / Tuman:</span> <span class="val" style="font-size:0.8rem; text-align:right;">${regionName},<br>${districtName}</span></div>
            <div class="sheet-stat"><span class="label">Suv sathi holati:</span> <span class="val">${wl}</span></div>
            <div class="sheet-stat"><span class="label">Hozirgi oqim tezligi:</span> <span class="val">${flow}</span></div>
            <div class="sheet-stat"><span class="label">Tarmoq yangilanishi:</span> <span class="val">Bugun, ${timeStr}</span></div>
            <button class="btn btn-primary" style="margin-top: 15px;">To'liq hisobotni yuklash</button>
        `;
        document.getElementById('sheet-region-content').innerHTML = content;
        document.getElementById('region-info-sheet').classList.add('open');
    },

    showSalinityInfo(districtName, regionName, salinity) {
        document.getElementById('sheet-region-name').textContent = districtName;
        
        const salText = salinity === 'low' ? 'Past (Normada)' : (salinity === 'high' ? 'Kuchli sho\'rlanish' : "O'rtacha daraja");
        const impact = salinity === 'low' ? 'Ekinlarga xavf yo\'q' : (salinity === 'high' ? 'Xavfli (Hosildorlik 30-40% gacha tushishi mumkin)' : "Profilaktika talab etiladi");

        const content = `
            <div class="sheet-stat"><span class="label">Viloyat nomi:</span> <span class="val">${regionName}</span></div>
            <div class="sheet-stat"><span class="label">Tahlil darajasi:</span> <span class="val">${salText}</span></div>
            <div class="sheet-stat"><span class="label">Qishloq xo'jaligi ta'siri:</span> <span class="val" style="text-align: right; max-width: 60%;">${impact}</span></div>
            <button class="btn btn-primary" style="margin-top: 15px;">Agrar chora-tadbirlar rejasi</button>
        `;
        document.getElementById('sheet-region-content').innerHTML = content;
        document.getElementById('region-info-sheet').classList.add('open');
    },

    generateChartColors(data) {
        return data.map(val => {
            if (val > 60) return '#54d62c';      // Good -> Green
            else if (val > 30) return '#ffc107'; // Moderate -> Yellow
            else return '#ff4842';               // Scarce -> Red
        });
    },

    initCharts() {
        const labels = this.regionsData.map(r => r.name.replace(' vil.', '').replace(' R.', ''));
        const ctxAll = document.getElementById('allRegionsChart').getContext('2d');
        const ctxSalinity = document.getElementById('salinityChart').getContext('2d');

        const waterDataKun = [ 65, 45, 20, 80, 55, 30, 75, 50, 25, 60, 40, 90, 15 ];
        const colorsKun = this.generateChartColors(waterDataKun);

        this.allRegionsChartInstance = new Chart(ctxAll, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: "Suv holati indeksi",
                    data: waterDataKun,
                    backgroundColor: colorsKun,
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { ticks: { font: { size: 9 }, maxRotation: 90, minRotation: 90 } },
                    y: { grid: { borderDash: [5, 5] }, beginAtZero: true, max: 100 }
                }
            }
        });

        const generateSalinityColors = (arr) => {
            return arr.map(val => {
                if (val > 60) return '#ff4842';
                else if (val > 30) return '#ffc107';
                else return '#54d62c';
            })
        }

        const salinityDataKun = [20, 80, 35, 10, 50, 75, 25, 45, 90, 15, 60, 30, 85];
        const sColorsKun = generateSalinityColors(salinityDataKun);

        this.salinityChartInstance = new Chart(ctxSalinity, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: "Sho'rlanish xavfi indeksi",
                    data: salinityDataKun,
                    backgroundColor: sColorsKun,
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { ticks: { font: { size: 9 }, maxRotation: 90, minRotation: 90 } },
                    y: { grid: { borderDash: [5, 5] }, beginAtZero: true, max: 100 }
                }
            }
        });
    },

    updateCharts(period) {
        let waterData, salinityData;
        if (period === 'kun') {
            waterData = [ 65, 45, 20, 80, 55, 30, 75, 50, 25, 60, 40, 90, 15 ];
            salinityData = [20, 80, 35, 10, 50, 75, 25, 45, 90, 15, 60, 30, 85];
        } else if (period === 'hafta') {
            waterData = [ 75, 35, 50, 85, 40, 60, 20, 90, 30, 65, 55, 45, 70 ];
            salinityData = [30, 55, 80, 25, 60, 15, 90, 45, 35, 75, 50, 20, 65];
        } else if (period === 'oy') {
            waterData = [ 85, 60, 40, 95, 25, 80, 50, 75, 35, 90, 20, 55, 45 ];
            salinityData = [40, 30, 60, 15, 85, 25, 50, 75, 90, 35, 80, 55, 20];
        }

        const wColors = this.generateChartColors(waterData);
        const sColors = salinityData.map(val => {
            if (val > 60) return '#ff4842';
            else if (val > 30) return '#ffc107';
            else return '#54d62c';
        });

        this.allRegionsChartInstance.data.datasets[0].data = waterData;
        this.allRegionsChartInstance.data.datasets[0].backgroundColor = wColors;
        this.allRegionsChartInstance.update();

        this.salinityChartInstance.data.datasets[0].data = salinityData;
        this.salinityChartInstance.data.datasets[0].backgroundColor = sColors;
        this.salinityChartInstance.update();
    },

    openVerificationModal() {
        document.getElementById('verification-modal').classList.add('active');
    },

    closeVerificationModal() {
        document.getElementById('verification-modal').classList.remove('active');
    },

    openNotifications() {
        document.getElementById('notifications-modal').classList.add('active');
        const badge = document.querySelector('.notifications .badge');
        if (badge) badge.style.display = 'none';
    },

    closeNotifications() {
        document.getElementById('notifications-modal').classList.remove('active');
    },

    submitVerification() {
        alert("Ma'lumotlar muvaffaqiyatli yuborildi!");
        this.generateMapData();
        this.generatePopulateFilters();
        this.closeVerificationModal();
        const btn = document.querySelector('.verify-btn');
        btn.innerHTML = `<i class='bx bx-check-circle'></i> Identifikatsiya qilingan`;
        btn.classList.replace('btn-primary', 'btn-outline');
        btn.style.color = 'var(--primary-green)';
        btn.style.borderColor = 'var(--primary-green)';
        btn.onclick = null;
    },

    autoFillAndSubmit(text) {
        document.getElementById('ai-input-field').value = text;
        this.sendAIRequest();
    },

    async sendAIRequest() {
        const inputField = document.getElementById('ai-input-field');
        const promptText = inputField.value.trim();
        if (!promptText) return;

        const responseContainer = document.getElementById('ai-response-container');
        const loadingSpinner = document.getElementById('ai-loading');

        // UI Reset
        loadingSpinner.style.display = 'block';
        responseContainer.style.display = 'none';
        
        // Disable input while loading
        inputField.disabled = true;

        try {
            const response = await fetch('http://127.0.0.1:8000/ask', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ prompt: promptText })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Server error');
            }

            // Success state
            responseContainer.textContent = data.answer;
            responseContainer.style.display = 'block';
            responseContainer.style.borderLeftColor = 'var(--primary-blue)';
            responseContainer.style.backgroundColor = '#e0f2fe';
            responseContainer.style.color = '#0369a1';

        } catch (error) {
            console.error('AI Request failed:', error);
            responseContainer.textContent = "Server bilan aloqa yo‘q, iltimos qayta urinib ko‘ring.";
            responseContainer.style.display = 'block';
            responseContainer.style.borderLeftColor = 'var(--color-red)';
            responseContainer.style.backgroundColor = '#ffe4e1';
            responseContainer.style.color = '#b91c1c';
        } finally {
            loadingSpinner.style.display = 'none';
            inputField.disabled = false;
        }
    }
};

window.addEventListener('DOMContentLoaded', () => {
    app.init();
    
    document.getElementById('map-container').addEventListener('click', () => {
        document.getElementById('region-info-sheet').classList.remove('open');
    });
});
