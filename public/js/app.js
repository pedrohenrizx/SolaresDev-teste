const API_BASE = '/api';

// Format date helper
function formatDate(dateStr) {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
}

// Fetch and render Dashboard
async function loadDashboard() {
    const container = document.getElementById('dashboard-content');
    try {
        const res = await fetch(`${API_BASE}/dashboard`);
        const data = await res.json();

        if (data.message === 'success') {
            container.innerHTML = '';

            if (data.data.length === 0) {
                container.innerHTML = '<p class="text-gray-500 text-center">Nenhum plantão encontrado.</p>';
                return;
            }

            data.data.forEach(shift => {
                const isUnassigned = shift.status === 'unassigned';
                const isAvailable = shift.status === 'available_for_trade';

                let borderClass = 'border-l-4 border-blue-500';
                let statusText = '<span class="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">Confirmado</span>';

                if (isUnassigned) {
                    borderClass = 'border-l-4 border-red-500 bg-red-50 animate-pulse';
                    statusText = '<span class="text-xs px-2 py-1 bg-red-100 text-red-800 rounded font-bold">⚠️ Furo na Escala</span>';
                } else if (isAvailable) {
                    borderClass = 'border-l-4 border-yellow-500';
                    statusText = '<span class="text-xs px-2 py-1 bg-yellow-100 text-yellow-800 rounded">Disponível p/ Troca</span>';
                }

                const professionalInfo = shift.name ? `<p class="text-sm font-medium">${shift.name} <span class="text-xs text-gray-500">(${shift.specialization || shift.role})</span></p>` : '<p class="text-sm text-red-600 font-bold">Sem profissional alocado!</p>';

                const card = `
                    <div class="bg-white p-4 rounded shadow-sm border border-gray-200 ${borderClass}">
                        <div class="flex justify-between items-start mb-2">
                            <h3 class="font-bold text-gray-800">${shift.sector}</h3>
                            ${statusText}
                        </div>
                        <div class="text-sm text-gray-600 mb-2">
                            📅 ${formatDate(shift.date)} ⏰ ${shift.start_time} - ${shift.end_time}
                        </div>
                        ${professionalInfo}
                    </div>
                `;
                container.innerHTML += card;
            });
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
        container.innerHTML = '<p class="text-red-500">Erro ao carregar dados.</p>';
    }
}

// Fetch and render Marketplace
async function loadMarketplace() {
    const container = document.getElementById('marketplace-content');
    try {
        const res = await fetch(`${API_BASE}/marketplace`);
        const data = await res.json();

        if (data.message === 'success') {
            container.innerHTML = '';

            if (data.data.length === 0) {
                container.innerHTML = '<p class="text-gray-500 text-center">Nenhum plantão disponível para troca no momento.</p>';
                return;
            }

            data.data.forEach(shift => {
                const card = `
                    <div class="bg-white p-4 rounded shadow-sm border border-gray-200 border-l-4 border-green-500">
                        <h3 class="font-bold text-gray-800">${shift.sector}</h3>
                        <div class="text-sm text-gray-600 my-2">
                            📅 ${formatDate(shift.date)} ⏰ ${shift.start_time} - ${shift.end_time}
                        </div>
                        <p class="text-sm text-gray-500 mb-3">Liberado por: ${shift.name} (${shift.specialization})</p>
                        <button onclick="acceptTrade(${shift.id})" class="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded text-sm transition">
                            Assumir Plantão
                        </button>
                    </div>
                `;
                container.innerHTML += card;
            });
        }
    } catch (error) {
        console.error('Error loading marketplace:', error);
        container.innerHTML = '<p class="text-red-500">Erro ao carregar marketplace.</p>';
    }
}

// Accept trade action
async function acceptTrade(shiftId) {
    if(!confirm('Confirma que deseja assumir este plantão?')) return;

    try {
        const res = await fetch(`${API_BASE}/marketplace/trade`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                shift_id: shiftId,
                new_user_id: 2 // Hardcoded to Dr. João Silva for demo
            })
        });

        const data = await res.json();
        if (data.message === 'success') {
            alert('Plantão assumido com sucesso!');
            loadMarketplace(); // Reload the list
        } else {
            alert('Erro ao assumir plantão: ' + data.error);
        }
    } catch (error) {
        console.error('Error accepting trade:', error);
        alert('Erro de conexão ao assumir plantão.');
    }
}

// Fetch and render Profile Schedule
async function loadProfile(userId) {
    const container = document.getElementById('profile-content');
    try {
        const res = await fetch(`${API_BASE}/profile/${userId}`);
        const data = await res.json();

        if (data.message === 'success') {
            container.innerHTML = '';

            if (data.data.length === 0) {
                container.innerHTML = '<p class="text-gray-500 text-center">Nenhum plantão agendado.</p>';
                return;
            }

            data.data.forEach(shift => {
                const card = `
                    <div class="bg-white p-4 rounded shadow-sm border border-gray-200 border-l-4 border-purple-500">
                        <div class="flex justify-between items-center mb-2">
                            <h3 class="font-bold text-gray-800">${shift.sector}</h3>
                            <button class="text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 py-1 px-2 rounded">Oferecer Troca</button>
                        </div>
                        <div class="text-sm text-gray-600">
                            📅 ${formatDate(shift.date)} ⏰ ${shift.start_time} - ${shift.end_time}
                        </div>
                        <div class="mt-3 flex justify-between">
                            <button class="text-xs flex items-center text-purple-600 hover:text-purple-800">
                                📍 Check-in Geolocalizado
                            </button>
                        </div>
                    </div>
                `;
                container.innerHTML += card;
            });
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        container.innerHTML = '<p class="text-red-500">Erro ao carregar perfil.</p>';
    }
}
