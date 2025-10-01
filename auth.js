class AuthManager {
    constructor() {
        this.user = JSON.parse(localStorage.getItem('user')) || null;
        this.init();
    }

    init() {
        this.updateAuthUI();
    }

    login(email, password) {
        // Simular autenticação
        if (email && password) {
            const user = {
                id: Date.now(),
                email,
                name: email.split('@')[0],
                plan: 'free',
                trialUsed: false,
                createdAt: new Date().toISOString()
            };
            
            this.user = user;
            localStorage.setItem('user', JSON.stringify(user));
            this.updateAuthUI();
            return true;
        }
        return false;
    }

    register(email, password, name) {
        if (email && password && name) {
            const user = {
                id: Date.now(),
                email,
                name,
                plan: 'free',
                trialUsed: false,
                createdAt: new Date().toISOString()
            };
            
            this.user = user;
            localStorage.setItem('user', JSON.stringify(user));
            this.updateAuthUI();
            return true;
        }
        return false;
    }

    logout() {
        this.user = null;
        localStorage.removeItem('user');
        localStorage.removeItem('designsUsed');
        this.updateAuthUI();
    }

    startFreeTrial() {
        if (this.user && !this.user.trialUsed) {
            this.user.plan = 'pro';
            this.user.trialUsed = true;
            this.user.trialEnds = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
            localStorage.setItem('user', JSON.stringify(this.user));
            this.updateAuthUI();
            return true;
        }
        return false;
    }

    upgradePlan(plan) {
        if (this.user) {
            this.user.plan = plan;
            this.user.trialEnds = null;
            localStorage.setItem('user', JSON.stringify(this.user));
            this.updateAuthUI();
            return true;
        }
        return false;
    }

    isLoggedIn() {
        return !!this.user;
    }

    getCurrentPlan() {
        if (!this.user) return 'free';
        
        // Verificar se trial expirou
        if (this.user.trialEnds && new Date() > new Date(this.user.trialEnds)) {
            this.user.plan = 'free';
            this.user.trialEnds = null;
            localStorage.setItem('user', JSON.stringify(this.user));
        }
        
        return this.user.plan;
    }

    updateAuthUI() {
        const authSection = document.getElementById('authSection');
        const userSection = document.getElementById('userSection');
        
        if (this.isLoggedIn()) {
            if (authSection) authSection.classList.add('hidden');
            if (userSection) userSection.classList.remove('hidden');
            
            const userName = document.getElementById('userName');
            const userPlan = document.getElementById('userPlan');
            
            if (userName) userName.textContent = this.user.name;
            if (userPlan) userPlan.textContent = this.getCurrentPlan().toUpperCase();
            
            // Atualizar plano no designer principal
            if (window.aiDesigner) {
                window.aiDesigner.userPlan = this.getCurrentPlan();
                window.aiDesigner.updatePlanDisplay();
            }
        } else {
            if (authSection) authSection.classList.remove('hidden');
            if (userSection) userSection.classList.add('hidden');
        }
    }

    showAuthModal(mode = 'login') {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4';
        modal.innerHTML = `
            <div class="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6">
                <div class="text-center mb-6">
                    <h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-2" id="authTitle">
                        ${mode === 'login' ? 'Login' : 'Criar Conta'}
                    </h2>
                    <p class="text-gray-600 dark:text-gray-300">
                        ${mode === 'login' ? 'Entre na sua conta' : 'Crie sua conta gratuita'}
                    </p>
                </div>
                
                <form id="authForm" class="space-y-4">
                    ${mode === 'register' ? `
                        <div>
                            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nome</label>
                            <input type="text" id="authName" class="w-full p-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500" required>
                        </div>
                    ` : ''}
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
                        <input type="email" id="authEmail" class="w-full p-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500" required>
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Senha</label>
                        <input type="password" id="authPassword" class="w-full p-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500" required>
                    </div>
                    
                    <button type="submit" class="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-xl font-bold hover:scale-105 transition-all">
                        ${mode === 'login' ? 'Entrar' : 'Criar Conta'}
                    </button>
                </form>
                
                <div class="mt-4 text-center">
                    <button id="switchMode" class="text-purple-600 hover:text-purple-700 text-sm">
                        ${mode === 'login' ? 'Não tem conta? Criar uma' : 'Já tem conta? Fazer login'}
                    </button>
                </div>
                
                <button onclick="this.closest('.fixed').remove()" class="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl">
                    &times;
                </button>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        const form = modal.querySelector('#authForm');
        const switchBtn = modal.querySelector('#switchMode');
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = modal.querySelector('#authEmail').value;
            const password = modal.querySelector('#authPassword').value;
            const name = modal.querySelector('#authName')?.value;
            
            let success = false;
            if (mode === 'login') {
                success = this.login(email, password);
            } else {
                success = this.register(email, password, name);
            }
            
            if (success) {
                modal.remove();
                this.showWelcomeMessage();
            } else {
                alert('Erro na autenticação. Tente novamente.');
            }
        });
        
        switchBtn.addEventListener('click', () => {
            modal.remove();
            this.showAuthModal(mode === 'login' ? 'register' : 'login');
        });
    }

    showWelcomeMessage() {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4';
        modal.innerHTML = `
            <div class="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 text-center">
                <div class="text-6xl mb-4">🎉</div>
                <h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-4">Bem-vindo!</h2>
                <p class="text-gray-600 dark:text-gray-300 mb-6">Sua conta foi criada com sucesso!</p>
                
                ${!this.user.trialUsed ? `
                    <div class="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900 dark:to-pink-900 p-4 rounded-xl mb-6">
                        <h3 class="font-bold text-purple-800 dark:text-purple-200 mb-2">🚀 Teste Grátis Disponível!</h3>
                        <p class="text-sm text-purple-600 dark:text-purple-300 mb-4">7 dias de acesso PRO gratuito</p>
                        <button onclick="window.authManager.startTrialFromWelcome()" class="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-all font-semibold">
                            Iniciar Teste Grátis
                        </button>
                    </div>
                ` : ''}
                
                <button onclick="this.closest('.fixed').remove()" class="w-full bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-white py-3 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-500 transition-all">
                    Continuar
                </button>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    startTrialFromWelcome() {
        if (this.startFreeTrial()) {
            document.querySelector('.fixed').remove();
            this.showTrialStartedMessage();
        }
    }

    showTrialStartedMessage() {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4';
        modal.innerHTML = `
            <div class="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 text-center">
                <div class="text-6xl mb-4">🎊</div>
                <h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-4">Teste Grátis Ativado!</h2>
                <p class="text-gray-600 dark:text-gray-300 mb-4">Você agora tem acesso PRO por 7 dias!</p>
                
                <div class="bg-green-50 dark:bg-green-900 p-4 rounded-xl mb-6">
                    <h3 class="font-bold text-green-800 dark:text-green-200 mb-2">✨ Recursos Desbloqueados:</h3>
                    <ul class="text-sm text-green-600 dark:text-green-300 space-y-1">
                        <li>• 50 designs por mês</li>
                        <li>• Todos os estilos e paletas</li>
                        <li>• Alta resolução</li>
                        <li>• Suporte prioritário</li>
                    </ul>
                </div>
                
                <button onclick="this.closest('.fixed').remove()" class="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-xl font-bold hover:scale-105 transition-all">
                    Começar a Criar!
                </button>
            </div>
        `;
        
        document.body.appendChild(modal);
    }
}

// Inicializar gerenciador de autenticação
window.authManager = new AuthManager();

// Adicionar método para mostrar modal de teste
AuthManager.prototype.showTrialModal = function() {
    if (!this.user || this.user.trialUsed) {
        alert('Teste grátis não disponível.');
        return;
    }
    
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4';
    modal.innerHTML = `
        <div class="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6">
            <div class="text-center">
                <div class="text-6xl mb-4">🎁</div>
                <h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-4">Teste Grátis PRO</h2>
                <p class="text-gray-600 dark:text-gray-300 mb-6">Experimente todos os recursos PRO por 7 dias gratuitamente!</p>
                
                <div class="bg-purple-50 dark:bg-purple-900 p-4 rounded-xl mb-6">
                    <h3 class="font-bold text-purple-800 dark:text-purple-200 mb-2">✨ O que você ganha:</h3>
                    <ul class="text-sm text-purple-600 dark:text-purple-300 space-y-1">
                        <li>• 50 designs por mês</li>
                        <li>• Todos os estilos e paletas</li>
                        <li>• Alta resolução</li>
                        <li>• Suporte prioritário</li>
                    </ul>
                </div>
                
                <div class="space-y-3">
                    <button onclick="window.authManager.startFreeTrial(); this.closest('.fixed').remove(); window.aiDesigner.updatePlanDisplay()" class="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-xl font-bold hover:scale-105 transition-all">
                        🚀 Iniciar Teste Grátis
                    </button>
                    <button onclick="this.closest('.fixed').remove()" class="w-full bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-white py-3 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-500 transition-all">
                        Talvez Depois
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
};