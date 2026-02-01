const pets = [
    { 
        name: "Shadow Dragon", 
        value: 1000, 
        neonValue: 3900, 
        megaValue: 13500,
        rideValue: 1015, // Custom value if Ride
        flyValue: 1025,  // Custom value if Fly
        image: "./images/shadow.png.png" 
    },
    { 
        name: "Bat Dragon", 
        value: 950, 
        neonValue: 3600, 
        megaValue: 12000,
        rideValue: 965,
        flyValue: 975,
        image: "./images/bat.png." 
    },
    { 
        name: "Giraffe", 
        value: 800, 
        neonValue: 2800, 
        megaValue: 9500,
        rideValue: 810,
        flyValue: 820,
        image: "./images/giraffe.png." 
    },
    { 
        name: "Frost Dragon", 
        value: 182, 
        neonValue: 384, 
        megaValue: 1166,
        rideValue: 182,
        flyValue: 182,
        image: "./images/frost.png.png" 
    },
    { 
        name: "Owl", 
        value: 380, 
        neonValue: 1300, 
        megaValue: 4600,
        rideValue: 390,
        flyValue: 400,
        image: "./images/owl.png." 
    },
    { 
        name: "Parrot", 
        value: 320, 
        neonValue: 1050, 
        megaValue: 3800,
        rideValue: 330,
        flyValue: 340,
        image: "./images/parrot.png.png" 
    },
    { 
        name: "Crow", 
        value: 250, 
        neonValue: 850, 
        megaValue: 3200,
        rideValue: 260,
        flyValue: 270,
        image: "./images/crow.png.png" 
    },
    { 
        name: "Evil Unicorn", 
        value: 260, 
        neonValue: 880, 
        megaValue: 3300,
        rideValue: 270,
        flyValue: 280,
        image: "./images/evil_unicorn.png.png" 
    }
];

let totals = { you: 0, them: 0 };
let currentSide = '';
let activeMods = { f: false, r: false, n: false, m: false, d: true }; 

function openMenu(side) {
    currentSide = side;
    activeMods = { f: false, r: false, n: false, m: false, d: true }; 
    document.getElementById('petMenu').style.display = 'block';
    
    const options = document.getElementById('petOptions');
    options.innerHTML = `
        <div class="search-wrap"><input type="text" placeholder="Search" id="petSearch" oninput="renderPetOptions()"></div>
        <div class="modifier-bar">
            <button class="mod-btn" id="btn-f" onclick="toggleMod('f')">F</button>
            <button class="mod-btn" id="btn-r" onclick="toggleMod('r')">R</button>
            <button class="mod-btn active-d" id="btn-d" onclick="toggleMod('d')">D</button>
            <button class="mod-btn" id="btn-n" onclick="toggleMod('n')">N</button>
            <button class="mod-btn" id="btn-m" onclick="toggleMod('m')">M</button>
        </div>
        <div id="petListGrid"></div>
    `;
    renderPetOptions();
}

function toggleMod(mod) {
    if (mod === 'd') {
        activeMods.d = true;
        activeMods.f = false;
        activeMods.r = false;
    } else if (mod === 'f' || mod === 'r') {
        activeMods[mod] = !activeMods[mod];
        activeMods.d = (!activeMods.f && !activeMods.r);
    } else {
        activeMods[mod] = !activeMods[mod];
        if (mod === 'm' && activeMods.m) activeMods.n = false;
        if (mod === 'n' && activeMods.n) activeMods.m = false;
    }

    // Update Button UI
    document.getElementById('btn-f').className = `mod-btn ${activeMods.f ? 'active-f' : ''}`;
    document.getElementById('btn-r').className = `mod-btn ${activeMods.r ? 'active-r' : ''}`;
    document.getElementById('btn-d').className = `mod-btn ${activeMods.d ? 'active-d' : ''}`;
    document.getElementById('btn-n').className = `mod-btn ${activeMods.n ? 'active-n' : ''}`;
    document.getElementById('btn-m').className = `mod-btn ${activeMods.m ? 'active-m' : ''}`;
}

function renderPetOptions() {
    const searchTerm = document.getElementById('petSearch').value.toLowerCase();
    const listGrid = document.getElementById('petListGrid');
    listGrid.innerHTML = '';
    
    pets.filter(p => p.name.toLowerCase().includes(searchTerm)).forEach(pet => {
        let div = document.createElement('div');
        div.className = 'pet-item';
        div.innerHTML = `<img src="${pet.image}" style="width:40px;"><span>${pet.name}</span>`;
        div.onclick = () => selectPet(pet);
        listGrid.appendChild(div);
    });
}

function selectPet(pet) {
    const gridId = currentSide === 'you' ? 'yourGrid' : 'theirGrid';
    const slots = document.getElementById(gridId).querySelectorAll('.slot');
    
    for (let i = 1; i < slots.length; i++) {
        if (slots[i].querySelector('img') === null) {
            
            // 1. Start with the Base (Regular, Neon, or Mega)
            let baseVal = pet.value;
            if (activeMods.m) baseVal = pet.megaValue;
            else if (activeMods.n) baseVal = pet.neonValue;

            let finalVal = baseVal;

            // 2. Handle Potion Logic
            if (activeMods.d) {
                // No Potion (D) Bonus for high-tiers
                if (baseVal >= 250) finalVal *= 1.15; 
            } else {
                // COMBINE LOGIC: 
                // If Ride is active, add the ride bonus
                if (activeMods.r) {
                    let rideBonus = pet.rideValue ? (pet.rideValue - pet.value) : 10;
                    finalVal += rideBonus;
                }
                // If Fly is active, add the fly bonus too
                if (activeMods.f) {
                    let flyBonus = pet.flyValue ? (pet.flyValue - pet.value) : 15;
                    finalVal += flyBonus;
                }
            }

            // Visuals
            slots[i].innerHTML = `<img src="${pet.image}" style="width:100%; height:100%; object-fit:contain;">`;
            slots[i].className = 'slot'; 
            if (activeMods.m) slots[i].classList.add('mega');
            else if (activeMods.n) slots[i].classList.add('neon');
            if (activeMods.r) slots[i].classList.add('ride');
            if (activeMods.f) slots[i].classList.add('fly');

            // Update Totals
            totals[currentSide] += finalVal;
            const displayId = (currentSide === 'you') ? 'yourTotal' : 'theirTotal';
            document.getElementById(displayId).innerText = Math.round(totals[currentSide]);
            
            const savedVal = finalVal;
            const side = currentSide;
            slots[i].onclick = () => {
                totals[side] -= savedVal;
                document.getElementById(displayId).innerText = Math.round(totals[side]);
                slots[i].innerHTML = "";
                slots[i].className = 'slot';
                slots[i].onclick = null;
                updateUI();
            };
            break;
        }
    }
    updateUI();
    closeMenu();
}
function closeMenu() { document.getElementById('petMenu').style.display = 'none'; }

function updateUI() {
    const diff = totals.you - totals.them;
    const indicator = document.getElementById('indicator');
    if (indicator) {
        let percent = 50 + (diff / 20); 
        indicator.style.width = Math.min(Math.max(percent, 10), 90) + "%";
    }
}