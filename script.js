class AIInteriorDesigner {
    constructor() {
        this.uploadedImage = null;
        this.selectedStyle = 'moderno';
        this.selectedColor = 'neutro';
        this.darkMode = localStorage.getItem('darkMode') === 'true';
        this.userPlan = window.authManager ? window.authManager.getCurrentPlan() : 'free';
        this.designsUsed = parseInt(localStorage.getItem('designsUsed')) || 0;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupDragAndDrop();
        this.setupTheme();
        this.updatePlanDisplay();
    }

    setupEventListeners() {
        const fileInput = document.getElementById('fileInput');
        const uploadArea = document.getElementById('uploadArea');
        const designBtn = document.getElementById('designBtn');

        uploadArea.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        designBtn.addEventListener('click', () => this.generateDesigns());

        // Style selection
        document.querySelectorAll('.style-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.selectStyle(e.target.closest('.style-btn').dataset.style);
            });
        });

        // Color selection
        document.querySelectorAll('.color-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.selectColor(e.target.closest('.color-btn').dataset.color);
            });
        });

        // Set default selections
        this.selectStyle('moderno');
        this.selectColor('neutro');
        
        // Theme toggle (removed)
    }

    setupDragAndDrop() {
        const uploadArea = document.getElementById('uploadArea');

        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFile(files[0]);
            }
        });
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            this.handleFile(file);
        }
    }

    handleFile(file) {
        if (!file.type.startsWith('image/')) {
            alert('Por favor, selecione apenas arquivos de imagem.');
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            alert('O arquivo deve ter no máximo 10MB.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.uploadedImage = e.target.result;
            this.showImagePreview(e.target.result);
            this.enableDesignButton();
        };
        reader.readAsDataURL(file);
    }

    showImagePreview(imageSrc) {
        const preview = document.getElementById('imagePreview');
        const previewImg = document.getElementById('previewImg');
        const uploadContent = document.getElementById('uploadContent');

        previewImg.src = imageSrc;
        preview.classList.remove('hidden');
        uploadContent.innerHTML = `
            <div class="text-4xl mb-2">✅</div>
            <p class="text-lg text-green-600 font-semibold">Imagem carregada!</p>
            <p class="text-sm text-gray-500">Clique para alterar</p>
        `;
    }

    selectStyle(style) {
        this.selectedStyle = style;
        document.querySelectorAll('.style-btn').forEach(btn => {
            btn.classList.remove('ring-4', 'ring-purple-500');
        });
        document.querySelector(`[data-style="${style}"]`).classList.add('ring-4', 'ring-purple-500');
    }

    selectColor(color) {
        this.selectedColor = color;
        document.querySelectorAll('.color-btn').forEach(btn => {
            btn.classList.remove('ring-4', 'ring-purple-500');
        });
        document.querySelector(`[data-color="${color}"]`).classList.add('ring-4', 'ring-purple-500');
    }

    enableDesignButton() {
        const designBtn = document.getElementById('designBtn');
        designBtn.disabled = false;
        designBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    }

    async generateDesigns() {
        if (!this.uploadedImage) {
            alert('Por favor, faça upload de uma imagem primeiro.');
            return;
        }

        if (!window.authManager.isLoggedIn()) {
            this.showLoginRequiredModal();
            return;
        }
        
        if (!this.canGenerateDesign()) {
            this.showUpgradeModal();
            return;
        }

        this.showLoading(true);
        
        // Simular processamento de IA
        await this.delay(3000);
        
        const designs = await this.createDesignVariations();
        this.lastGeneratedDesigns = designs;
        this.renderDesigns(designs);
        
        this.showLoading(false);
        this.incrementUsage();
    }

    async createDesignVariations() {
        const budget = document.getElementById('budget').value;
        
        const baseDesigns = [
            {
                id: 1,
                name: `${this.selectedStyle.charAt(0).toUpperCase() + this.selectedStyle.slice(1)} Elegante`,
                description: `Design ${this.selectedStyle} com paleta ${this.selectedColor} e orçamento ${budget}.`,
                image: await this.generateDesignImage(1),
                features: this.getStyleFeatures(this.selectedStyle),
                price: this.calculatePrice(budget, 'base'),
                rating: 4.8
            },
            {
                id: 2,
                name: `${this.selectedStyle.charAt(0).toUpperCase() + this.selectedStyle.slice(1)} Premium`,
                description: `Versão premium com elementos exclusivos e acabamentos superiores.`,
                image: await this.generateDesignImage(2),
                features: this.getStyleFeatures(this.selectedStyle, true),
                price: this.calculatePrice(budget, 'premium'),
                rating: 4.9
            },
            {
                id: 3,
                name: `${this.selectedStyle.charAt(0).toUpperCase() + this.selectedStyle.slice(1)} Compacto`,
                description: `Solução otimizada para espaços menores mantendo o estilo.`,
                image: await this.generateDesignImage(3),
                features: this.getStyleFeatures(this.selectedStyle, false, true),
                price: this.calculatePrice(budget, 'compact'),
                rating: 4.7
            }
        ];

        return baseDesigns;
    }

    getStyleFeatures(style, premium = false, compact = false) {
        const baseFeatures = {
            moderno: ['Linhas limpas', 'Cores neutras', 'Materiais contemporâneos', 'Iluminação LED'],
            minimalista: ['Menos é mais', 'Espaços abertos', 'Cores monocromáticas', 'Móveis funcionais'],
            rustico: ['Madeira natural', 'Pedras aparentes', 'Cores terrosas', 'Elementos artesanais'],
            vintage: ['Móveis antigos', 'Cores retrô', 'Texturas clássicas', 'Peças de época']
        };

        let features = [...baseFeatures[style]];

        if (premium) {
            features.push('Materiais premium', 'Acabamentos exclusivos', 'Iluminação inteligente');
        }

        if (compact) {
            features.push('Soluções multifuncionais', 'Otimização de espaço', 'Móveis sob medida');
        }

        return features;
    }

    calculatePrice(budget, type) {
        const budgetMultipliers = {
            baixo: { base: 3000, premium: 4500, compact: 2500 },
            medio: { base: 8000, premium: 12000, compact: 6500 },
            alto: { base: 25000, premium: 35000, compact: 20000 },
            premium: { base: 60000, premium: 85000, compact: 45000 }
        };

        return budgetMultipliers[budget][type];
    }

    async generateDesignImage(variant) {
        try {
            const baseImage = await this.loadImage(this.uploadedImage);
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            canvas.width = 400;
            canvas.height = 300;
            
            // Desenhar imagem original
            ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
            
            // Aplicar modificações específicas do estilo
            await this.applyStyleModifications(ctx, variant);
            
            // Badge identificador
            this.addStyleBadge(ctx, variant);
            
            return canvas.toDataURL();
        } catch (error) {
            console.error('Erro ao gerar design:', error);
            return this.uploadedImage;
        }
    }
    
    async applyStyleModifications(ctx, variant) {
        // Usar elementos desenhados ao invés de imagens externas para evitar CORS
        this.drawFurnitureElements(ctx, variant);
    }
    
    drawFurnitureElements(ctx, variant) {
        console.log('Iniciando geração de objetos para variant:', variant);
        
        // Usar IA generativa simulada para objetos realistas
        this.generateAIObjects(ctx, variant);
        
        console.log('Objetos gerados com sucesso');
    }
    
    generateAIObjects(ctx, variant) {
        // Analisar a foto real
        this.sceneAnalysis = this.analyzePhotoScene(ctx);
        
        // Criar objetos baseados na análise
        const aiObjects = this.createAIGeneratedObjects(this.sceneAnalysis, variant);
        
        // Renderizar cada objeto na foto
        aiObjects.forEach(obj => {
            this.renderPhotorealisticObject(ctx, obj);
        });
    }
    
    analyzePhotoScene(ctx) {
        const imageData = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
        const pixels = imageData.data;
        
        // Análise avançada multi-camada
        const edgeMap = this.detectEdges(pixels, imageData.width, imageData.height);
        const depthMap = this.calculateDepthMap(pixels, imageData.width, imageData.height);
        const floorPlane = this.detectFloorPlane(edgeMap, depthMap, imageData.width, imageData.height);
        const wallPlanes = this.detectWallPlanes(edgeMap, depthMap, imageData.width, imageData.height);
        const furniture = this.detectExistingFurniture(pixels, edgeMap, imageData.width, imageData.height);
        const lighting = this.analyzeLightingSources(pixels, imageData.width, imageData.height);
        const perspective = this.calculatePerspectiveMatrix(wallPlanes, floorPlane);
        const placementZones = this.calculateOptimalPlacement(floorPlane, furniture, wallPlanes);
        
        return {
            edgeMap,
            depthMap,
            floorPlane,
            wallPlanes,
            existingFurniture: furniture,
            lighting,
            perspective,
            placementZones
        };
    }
    
    detectEdges(pixels, width, height) {
        const edges = new Uint8Array(width * height);
        
        // Filtro Sobel para detecção de bordas
        for(let y = 1; y < height - 1; y++) {
            for(let x = 1; x < width - 1; x++) {
                let gx = 0, gy = 0;
                
                // Kernel Sobel X e Y
                for(let ky = -1; ky <= 1; ky++) {
                    for(let kx = -1; kx <= 1; kx++) {
                        const idx = ((y + ky) * width + (x + kx)) * 4;
                        const intensity = (pixels[idx] + pixels[idx + 1] + pixels[idx + 2]) / 3;
                        
                        // Sobel X
                        if(kx === -1) gx -= intensity * (ky === 0 ? 2 : 1);
                        if(kx === 1) gx += intensity * (ky === 0 ? 2 : 1);
                        
                        // Sobel Y
                        if(ky === -1) gy -= intensity * (kx === 0 ? 2 : 1);
                        if(ky === 1) gy += intensity * (kx === 0 ? 2 : 1);
                    }
                }
                
                const magnitude = Math.sqrt(gx * gx + gy * gy);
                edges[y * width + x] = Math.min(255, magnitude);
            }
        }
        
        return edges;
    }
    
    calculateDepthMap(pixels, width, height) {
        const depthMap = new Float32Array(width * height);
        
        // Estimar profundidade baseada em brilho, contraste e posição
        for(let y = 0; y < height; y++) {
            for(let x = 0; x < width; x++) {
                const idx = (y * width + x) * 4;
                const brightness = (pixels[idx] + pixels[idx + 1] + pixels[idx + 2]) / 3;
                
                // Calcular contraste local
                let contrast = 0;
                let count = 0;
                for(let dy = -2; dy <= 2; dy++) {
                    for(let dx = -2; dx <= 2; dx++) {
                        const ny = y + dy, nx = x + dx;
                        if(ny >= 0 && ny < height && nx >= 0 && nx < width) {
                            const nIdx = (ny * width + nx) * 4;
                            const nBrightness = (pixels[nIdx] + pixels[nIdx + 1] + pixels[nIdx + 2]) / 3;
                            contrast += Math.abs(brightness - nBrightness);
                            count++;
                        }
                    }
                }
                contrast /= count;
                
                // Perspectiva: objetos mais baixos estão mais próximos
                const perspectiveFactor = 1 - (y / height);
                
                // Combinar fatores para estimar profundidade
                depthMap[y * width + x] = (brightness / 255) * 0.4 + (contrast / 100) * 0.3 + perspectiveFactor * 0.3;
            }
        }
        
        return depthMap;
    }
    
    detectFloorPlane(edgeMap, depthMap, width, height) {
        const floorCandidates = [];
        
        // Detectar linhas horizontais fortes na metade inferior
        for(let y = Math.floor(height * 0.4); y < height - 5; y++) {
            let lineStrength = 0;
            let lineCount = 0;
            
            for(let x = 5; x < width - 5; x++) {
                const edgeStrength = edgeMap[y * width + x];
                if(edgeStrength > 50) {
                    lineStrength += edgeStrength;
                    lineCount++;
                }
            }
            
            if(lineCount > width * 0.3) {
                const avgStrength = lineStrength / lineCount;
                floorCandidates.push({ y, strength: avgStrength, coverage: lineCount / width });
            }
        }
        
        // Encontrar o melhor candidato
        floorCandidates.sort((a, b) => (b.strength * b.coverage) - (a.strength * a.coverage));
        
        const floorY = floorCandidates.length > 0 ? floorCandidates[0].y : height * 0.8;
        
        // Retornar plano do chão
        return {
            y: floorY,
            confidence: floorCandidates.length > 0 ? floorCandidates[0].strength / 255 : 0.5
        };
    }
    
    detectWallPlanes(edgeMap, depthMap, width, height) {
        const walls = [];
        
        // Detectar parede esquerda
        const leftWall = this.detectVerticalPlane(edgeMap, depthMap, width, height, 'left');
        if(leftWall) walls.push({ ...leftWall, side: 'left' });
        
        // Detectar parede direita
        const rightWall = this.detectVerticalPlane(edgeMap, depthMap, width, height, 'right');
        if(rightWall) walls.push({ ...rightWall, side: 'right' });
        
        // Detectar parede de fundo
        const backWall = this.detectBackWall(edgeMap, depthMap, width, height);
        if(backWall) walls.push({ ...backWall, side: 'back' });
        
        return walls;
    }
    
    detectVerticalPlane(edgeMap, depthMap, width, height, side) {
        const searchRange = side === 'left' ? [0, width * 0.4] : [width * 0.6, width];
        const step = side === 'left' ? 1 : -1;
        
        for(let x = searchRange[0]; x !== searchRange[1]; x += step) {
            let verticalStrength = 0;
            let verticalCount = 0;
            
            for(let y = height * 0.1; y < height * 0.9; y++) {
                const edgeStrength = edgeMap[Math.floor(y) * width + Math.floor(x)];
                if(edgeStrength > 30) {
                    verticalStrength += edgeStrength;
                    verticalCount++;
                }
            }
            
            if(verticalCount > height * 0.3) {
                return {
                    x,
                    strength: verticalStrength / verticalCount,
                    coverage: verticalCount / (height * 0.8)
                };
            }
        }
        
        return null;
    }
    
    detectBackWall(edgeMap, depthMap, width, height) {
        return {
            region: { x: width * 0.3, y: height * 0.2, w: width * 0.4, h: height * 0.4 },
            depth: 0.7,
            strength: 0.6
        };
    }
    
    calculateBounds(region, width) {
        let minX = width, minY = Infinity, maxX = 0, maxY = 0;
        
        for(const key of region) {
            const x = key % width;
            const y = Math.floor(key / width);
            minX = Math.min(minX, x);
            maxX = Math.max(maxX, x);
            minY = Math.min(minY, y);
            maxY = Math.max(maxY, y);
        }
        
        return {
            x: minX,
            y: minY,
            width: maxX - minX,
            height: maxY - minY
        };
    }
    
    classifyFurnitureType(bounds, aspectRatio) {
        if(aspectRatio > 2) return 'table';
        if(aspectRatio < 0.7) return 'chair';
        return 'furniture';
    }
    
    detectExistingFurniture(pixels, edgeMap, width, height) {
        const furniture = [];
        const minSize = 30;
        const visited = new Set();
        
        // Detectar regiões conectadas com bordas fortes
        for(let y = 0; y < height - minSize; y += 5) {
            for(let x = 0; x < width - minSize; x += 5) {
                if(visited.has(y * width + x)) continue;
                
                const region = this.floodFillRegion(edgeMap, x, y, width, height, visited);
                
                if(region.size > minSize * minSize && region.size < width * height * 0.3) {
                    const bounds = this.calculateBounds(region, width);
                    const aspectRatio = bounds.width / bounds.height;
                    
                    // Filtrar por forma e tamanho típicos de móveis
                    if(aspectRatio > 0.3 && aspectRatio < 4 && bounds.width > 20 && bounds.height > 15) {
                        furniture.push({
                            bounds,
                            size: region.size,
                            type: this.classifyFurnitureType(bounds, aspectRatio),
                            confidence: Math.min(1, region.size / (minSize * minSize * 4))
                        });
                    }
                }
            }
        }
        
        return furniture;
    }
    
    floodFillRegion(edgeMap, startX, startY, width, height, visited) {
        const region = new Set();
        const stack = [[startX, startY]];
        const threshold = 40;
        
        while(stack.length > 0) {
            const [x, y] = stack.pop();
            const key = y * width + x;
            
            if(x < 0 || x >= width || y < 0 || y >= height || visited.has(key)) continue;
            if(edgeMap[key] < threshold) continue;
            
            visited.add(key);
            region.add(key);
            
            // Adicionar vizinhos
            stack.push([x+1, y], [x-1, y], [x, y+1], [x, y-1]);
        }
        
        return region;
    }
    
    calculateOptimalPlacement(floorPlane, existingFurniture, wallPlanes) {
        const zones = [];
        const gridSize = 40;
        
        // Criar grid de zonas de posicionamento
        for(let y = floorPlane.y - 200; y < floorPlane.y; y += gridSize) {
            for(let x = 0; x < 400; x += gridSize) {
                if(y < 0 || x < 0) continue;
                
                const zone = {
                    x, y, width: gridSize, height: gridSize,
                    score: this.calculatePlacementScore(x, y, gridSize, floorPlane, existingFurniture, wallPlanes),
                    type: this.determineZoneType(x, y, wallPlanes)
                };
                
                if(zone.score > 0.3) {
                    zones.push(zone);
                }
            }
        }
        
        return zones.sort((a, b) => b.score - a.score);
    }
    
    analyzeLightingSources(pixels, width, height) {
        let brightestX = 0, brightestY = 0, maxBrightness = 0;
        
        for(let y = 0; y < height; y += 10) {
            for(let x = 0; x < width; x += 10) {
                const idx = (y * width + x) * 4;
                const brightness = (pixels[idx] + pixels[idx + 1] + pixels[idx + 2]) / 3;
                
                if(brightness > maxBrightness) {
                    maxBrightness = brightness;
                    brightestX = x;
                    brightestY = y;
                }
            }
        }
        
        return {
            sourceX: brightestX,
            sourceY: brightestY,
            intensity: maxBrightness / 255,
            direction: this.calculateLightDirection(brightestX, brightestY, width, height)
        };
    }
    
    determineZoneType(x, y, wallPlanes) {
        // Determinar tipo de zona baseado na posição
        if(x < 100) return 'wall-left';
        if(x > 300) return 'wall-right';
        if(y < 100) return 'wall-back';
        return 'floor';
    }
    
    rectanglesOverlap(x1, y1, w1, h1, x2, y2, w2, h2) {
        return !(x1 + w1 < x2 || x2 + w2 < x1 || y1 + h1 < y2 || y2 + h2 < y1);
    }
    
    calculateDistanceToNearestWall(x, y, walls) {
        let minDistance = Infinity;
        
        for(const wall of walls) {
            let distance;
            if(wall.side === 'left' || wall.side === 'right') {
                distance = Math.abs(x - wall.x);
            } else {
                distance = Math.abs(y - wall.region.y);
            }
            minDistance = Math.min(minDistance, distance);
        }
        
        return minDistance === Infinity ? 200 : minDistance;
    }
    
    calculatePerspectiveMatrix(wallPlanes, floorPlane) {
        return {
            vanishingX: 200,
            vanishingY: floorPlane.y * 0.6,
            scale: 1.0
        };
    }
    
    calculatePlacementScore(x, y, size, floorPlane, furniture, walls) {
        let score = 1.0;
        
        // Penalizar sobreposição com móveis existentes
        for(const item of furniture) {
            if(this.rectanglesOverlap(x, y, size, size, item.bounds.x, item.bounds.y, item.bounds.width, item.bounds.height)) {
                score -= 0.8;
            }
        }
        
        // Bonificar proximidade com paredes (para alguns tipos)
        const distanceToWall = this.calculateDistanceToNearestWall(x, y, walls);
        if(distanceToWall < 50) score += 0.3;
        
        // Bonificar posições no chão
        const distanceToFloor = Math.abs(y - floorPlane.y);
        if(distanceToFloor < 20) score += 0.4;
        
        // Penalizar bordas da imagem
        if(x < 20 || x > 380 || y < 20) score -= 0.5;
        
        return Math.max(0, score);
    }
    

    
    calculateLightDirection(x, y, width, height) {
        const centerX = width / 2;
        const centerY = height / 2;
        
        if(x < centerX && y < centerY) return 'top-left';
        if(x > centerX && y < centerY) return 'top-right';
        if(x < centerX && y > centerY) return 'bottom-left';
        return 'bottom-right';
    }
    
    calculateRealPerspective(walls, floorY) {
        let vanishingX = 200; // padrão
        
        if(walls.left && walls.right) {
            // Calcular ponto de fuga baseado nas paredes
            vanishingX = (walls.left.x + walls.right.x) / 2;
        }
        
        return {
            vanishingX,
            vanishingY: floorY * 0.6,
            scale: 1.0
        };
    }
    
    calculateRoomDepth(walls, perspective) {
        if(walls.left && walls.right) {
            return walls.right.x - walls.left.x;
        }
        return 300; // padrão
    }
    
    calculatePerspective(ctx) {
        return {
            vanishingX: ctx.canvas.width * 0.5,
            vanishingY: ctx.canvas.height * 0.4,
            scale: 1.0
        };
    }
    
    createAIGeneratedObjects(scene, variant) {
        const objects = [];
        
        // Usar zonas de posicionamento otimizadas
        const placementZones = scene.placementZones || [];
        
        const objectTemplates = {
            moderno: {
                1: ['modern_sofa', 'glass_table'],
                2: ['wall_tv', 'floor_lamp'],
                3: ['floating_shelf', 'abstract_art']
            },
            minimalista: {
                1: ['white_sofa', 'monstera_plant'],
                2: ['japanese_table'],
                3: ['minimal_lines']
            },
            rustico: {
                1: ['wood_table'],
                2: ['stone_fireplace'],
                3: ['leather_chair']
            },
            vintage: {
                1: ['victorian_chair'],
                2: ['gold_frames'],
                3: ['vintage_lamp']
            }
        };
        
        const objectTypes = objectTemplates[this.selectedStyle]?.[variant] || [];
        
        objectTypes.forEach((type, index) => {
            let position;
            
            if(placementZones[index]) {
                // Usar zona otimizada
                position = {
                    x: placementZones[index].x,
                    y: placementZones[index].y
                };
            } else {
                // Fallback simples
                position = {
                    x: 80 + index * 100,
                    y: scene.floorPlane ? scene.floorPlane.y - 40 : 200
                };
            }
            
            objects.push({
                type,
                x: Math.max(10, Math.min(position.x, 350)),
                y: Math.max(10, Math.min(position.y, 280))
            });
        });
        
        return objects;
    }
    
    findWallPosition(scene, objectType) {
        if(scene.walls.left && objectType.includes('art')) {
            return {
                x: scene.walls.left.x + 10,
                y: scene.floorY * 0.3
            };
        }
        
        if(scene.walls.right && objectType.includes('shelf')) {
            return {
                x: scene.walls.right.x - 80,
                y: scene.floorY * 0.4
            };
        }
        
        // Parede de fundo
        return {
            x: scene.perspective.vanishingX - 40,
            y: scene.floorY * 0.35
        };
    }
    
    getObjectWidth(type) {
        const widths = {
            modern_sofa: 100, glass_table: 60, wall_tv: 80, floor_lamp: 30,
            white_sofa: 80, monstera_plant: 30, japanese_table: 40,
            wood_table: 70, stone_fireplace: 60, leather_chair: 50,
            victorian_chair: 55, gold_frames: 100, vintage_lamp: 30
        };
        return widths[type] || 50;
    }
    
    getObjectHeight(type) {
        const heights = {
            modern_sofa: 40, glass_table: 20, wall_tv: 60, floor_lamp: 80,
            white_sofa: 35, monstera_plant: 60, japanese_table: 10,
            wood_table: 45, stone_fireplace: 100, leather_chair: 60,
            victorian_chair: 70, gold_frames: 30, vintage_lamp: 70
        };
        return heights[type] || 40;
    }
    
    calculatePerspectivePosition(scene, type, index) {
        const baseX = scene.perspective.vanishingX;
        const offsetX = (index - 1) * 100;
        
        return {
            x: baseX + offsetX,
            y: scene.floorY - this.getObjectHeight(type)
        };
    }
    
    renderPhotorealisticObject(ctx, obj) {
        ctx.save();
        
        // Posicionar objeto
        ctx.translate(obj.x, obj.y);
        
        // Calcular escala baseada na perspectiva
        const scale = this.calculateObjectScale(obj);
        ctx.scale(scale, scale);
        
        // Renderizar objeto baseado no tipo
        this.renderObjectWithMaterials(ctx, obj.type);
        
        ctx.restore();
        
        // Adicionar sombra simples
        this.addObjectShadow(ctx, obj, scale);
    }
    
    calculateObjectScale(obj) {
        // Objetos mais baixos na imagem ficam maiores (mais próximos)
        return Math.max(0.5, 1.2 - (obj.y / 300) * 0.5);
    }
    
    addObjectShadow(ctx, obj, scale) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
        const shadowWidth = 60 * scale;
        const shadowHeight = 8 * scale;
        ctx.fillRect(obj.x + 5, obj.y + 35 * scale, shadowWidth, shadowHeight);
    }
    
    renderObjectWithMaterials(ctx, type) {
        const renderers = {
            modern_sofa: () => this.renderModernSofaRealistic(ctx),
            glass_table: () => this.renderGlassTableRealistic(ctx),
            wall_tv: () => this.renderWallTVRealistic(ctx),
            floor_lamp: () => this.renderFloorLampRealistic(ctx),
            white_sofa: () => this.renderWhiteSofaRealistic(ctx),
            monstera_plant: () => this.renderMonsteraRealistic(ctx),
            japanese_table: () => this.renderJapaneseTableRealistic(ctx),
            wood_table: () => this.renderWoodTableRealistic(ctx),
            stone_fireplace: () => this.renderStoneFireplaceRealistic(ctx),
            leather_chair: () => this.renderLeatherChairRealistic(ctx),
            victorian_chair: () => this.renderVictorianChairRealistic(ctx),
            gold_frames: () => this.renderGoldFramesRealistic(ctx),
            vintage_lamp: () => this.renderVintageLampRealistic(ctx)
        };
        
        const renderer = renderers[type];
        if (renderer) renderer();
    }
    
    renderModernSofaRealistic(ctx) {
        // Sofá moderno com couro sintético
        const leatherGrad = ctx.createLinearGradient(0, 0, 0, 35);
        leatherGrad.addColorStop(0, '#34495e');
        leatherGrad.addColorStop(0.3, '#2c3e50');
        leatherGrad.addColorStop(0.7, '#1a252f');
        leatherGrad.addColorStop(1, '#151f2a');
        
        // Corpo principal
        ctx.fillStyle = leatherGrad;
        ctx.fillRect(0, 0, 100, 35);
        
        // Braços com volume
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(-5, -5, 8, 40);
        ctx.fillRect(97, -5, 8, 40);
        
        // Costuras do couro
        ctx.strokeStyle = '#1a252f';
        ctx.lineWidth = 0.5;
        for(let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(5, 8 + i*7);
            ctx.lineTo(95, 8 + i*7);
            ctx.stroke();
        }
        
        // Almofadas com textura
        for(let i = 0; i < 3; i++) {
            const x = 10 + i*25;
            const cushionGrad = ctx.createRadialGradient(x+10, -10, 2, x+10, -10, 12);
            cushionGrad.addColorStop(0, '#95a5a6');
            cushionGrad.addColorStop(1, '#7f8c8d');
            ctx.fillStyle = cushionGrad;
            ctx.fillRect(x, -15, 20, 15);
        }
    }
    
    renderGlassTableRealistic(ctx) {
        // Mesa de vidro com reflexos
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(0, 0, 60, 4);
        
        // Reflexos no vidro
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fillRect(5, 0, 50, 1);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(10, 2, 40, 1);
        
        // Pernas metálicas
        const metalGrad = ctx.createLinearGradient(0, 4, 0, 20);
        metalGrad.addColorStop(0, '#bdc3c7');
        metalGrad.addColorStop(1, '#95a5a6');
        ctx.fillStyle = metalGrad;
        ctx.fillRect(5, 4, 3, 16);
        ctx.fillRect(52, 4, 3, 16);
    }
    
    renderWallTVRealistic(ctx) {
        // TV com tela reflexiva realista
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(0, 0, 80, 50);
        
        // Moldura da TV
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 0, 80, 50);
        
        // Tela com conteúdo simulado
        const screenGrad = ctx.createRadialGradient(40, 25, 0, 40, 25, 30);
        screenGrad.addColorStop(0, '#2c3e50');
        screenGrad.addColorStop(0.6, '#34495e');
        screenGrad.addColorStop(1, '#1a1a1a');
        ctx.fillStyle = screenGrad;
        ctx.fillRect(3, 3, 74, 44);
        
        // Reflexo da luz ambiente
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(8, 8, 25, 15);
        
        // Suporte
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(35, 50, 10, 15);
        ctx.fillRect(25, 63, 30, 3);
    }
    
    renderMonsteraRealistic(ctx) {
        // Vaso cerâmico com textura
        const potGrad = ctx.createLinearGradient(0, 35, 0, 55);
        potGrad.addColorStop(0, '#ecf0f1');
        potGrad.addColorStop(0.5, '#bdc3c7');
        potGrad.addColorStop(1, '#95a5a6');
        ctx.fillStyle = potGrad;
        ctx.fillRect(5, 35, 20, 20);
        
        // Folhas da monstera com detalhes
        const leafColors = ['#27ae60', '#2ecc71', '#229954', '#1e8449'];
        
        for(let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2;
            const radius = 12 + Math.sin(i) * 3;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius * 0.8;
            
            ctx.save();
            ctx.translate(15 + x, 25 + y);
            ctx.rotate(angle + Math.PI/2);
            
            // Folha com gradiente
            const leafGrad = ctx.createLinearGradient(-3, -8, 3, 8);
            leafGrad.addColorStop(0, leafColors[i % 4]);
            leafGrad.addColorStop(1, leafColors[(i + 1) % 4]);
            ctx.fillStyle = leafGrad;
            
            // Formato de folha monstera
            ctx.beginPath();
            ctx.ellipse(0, 0, 4, 10, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Nervura central
            ctx.strokeStyle = '#1e8449';
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(0, -8);
            ctx.lineTo(0, 8);
            ctx.stroke();
            
            ctx.restore();
        }
    }
    
    renderStoneFireplaceRealistic(ctx) {
        // Estrutura principal
        ctx.fillStyle = '#5d4e75';
        ctx.fillRect(0, 0, 60, 80);
        
        // Pedras individuais com texturas
        const stoneColors = ['#696969', '#708090', '#778899', '#2f4f4f'];
        
        for(let row = 0; row < 6; row++) {
            for(let col = 0; col < 5; col++) {
                const x = col * 12;
                const y = row * 13;
                const colorIndex = (row + col) % stoneColors.length;
                
                // Pedra base
                ctx.fillStyle = stoneColors[colorIndex];
                ctx.fillRect(x, y, 11, 12);
                
                // Textura da pedra
                ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
                for(let i = 0; i < 8; i++) {
                    ctx.fillRect(x + Math.random() * 10, y + Math.random() * 10, 1, 1);
                }
                
                // Highlight
                ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
                ctx.fillRect(x, y, 11, 2);
            }
        }
        
        // Abertura da lareira
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(10, 15, 40, 25);
        
        // Fogo realista
        const fireGrad = ctx.createRadialGradient(30, 30, 0, 30, 25, 15);
        fireGrad.addColorStop(0, 'rgba(255, 255, 0, 0.8)');
        fireGrad.addColorStop(0.3, 'rgba(255, 165, 0, 0.7)');
        fireGrad.addColorStop(0.7, 'rgba(255, 69, 0, 0.6)');
        fireGrad.addColorStop(1, 'rgba(139, 0, 0, 0.3)');
        
        ctx.fillStyle = fireGrad;
        ctx.beginPath();
        ctx.ellipse(30, 30, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Faíscas
        ctx.fillStyle = 'rgba(255, 255, 0, 0.6)';
        for(let i = 0; i < 5; i++) {
            ctx.fillRect(25 + Math.random() * 10, 20 + Math.random() * 8, 1, 1);
        }
    }
    
    renderVictorianChairRealistic(ctx) {
        // Estrutura da poltrona
        const velvetGrad = ctx.createLinearGradient(0, 0, 0, 40);
        velvetGrad.addColorStop(0, '#8b0000');
        velvetGrad.addColorStop(0.3, '#a0522d');
        velvetGrad.addColorStop(0.7, '#8b0000');
        velvetGrad.addColorStop(1, '#654321');
        
        // Assento
        ctx.fillStyle = velvetGrad;
        ctx.fillRect(0, 20, 55, 35);
        
        // Encosto alto
        ctx.fillRect(5, 0, 45, 25);
        
        // Braços curvos
        ctx.beginPath();
        ctx.arc(-2, 25, 8, 0, Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(57, 25, 8, 0, Math.PI);
        ctx.fill();
        
        // Textura aveludada
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        for(let i = 0; i < 150; i++) {
            ctx.fillRect(Math.random() * 55, Math.random() * 55, 1, 1);
        }
        
        // Botões capitonê dourados
        ctx.fillStyle = '#daa520';
        const buttonPositions = [[15, 10], [30, 10], [45, 10], [15, 25], [30, 25], [45, 25]];
        buttonPositions.forEach(([x, y]) => {
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
            
            // Sombra do botão
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.beginPath();
            ctx.arc(x + 1, y + 1, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#daa520';
        });
        
        // Pernas ornamentadas
        ctx.fillStyle = '#654321';
        ctx.fillRect(5, 55, 6, 15);
        ctx.fillRect(44, 55, 6, 15);
        
        // Detalhes dourados nas pernas
        ctx.fillStyle = '#daa520';
        ctx.fillRect(6, 57, 4, 2);
        ctx.fillRect(45, 57, 4, 2);
    }
    
    renderGoldFramesRealistic(ctx) {
        // Molduras ornamentadas
        const goldGrad = ctx.createLinearGradient(0, 0, 40, 30);
        goldGrad.addColorStop(0, '#ffd700');
        goldGrad.addColorStop(0.3, '#daa520');
        goldGrad.addColorStop(0.7, '#b8860b');
        goldGrad.addColorStop(1, '#8b7355');
        
        // Primeira moldura
        ctx.strokeStyle = goldGrad;
        ctx.lineWidth = 4;
        ctx.strokeRect(0, 0, 40, 30);
        
        // Segunda moldura
        ctx.strokeRect(60, 0, 40, 30);
        
        // Ornamentos nos cantos
        ctx.fillStyle = '#daa520';
        const corners = [[2, 2], [38, 2], [2, 28], [38, 28], [62, 2], [98, 2], [62, 28], [98, 28]];
        corners.forEach(([x, y]) => {
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
        });
        
        // Conteúdo dos quadros (pinturas simuladas)
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(4, 4, 32, 22);
        ctx.fillRect(64, 4, 32, 22);
        
        ctx.fillStyle = '#2e8b57';
        ctx.fillRect(8, 8, 24, 14);
        ctx.fillRect(68, 8, 24, 14);
    }
    
    renderVintageLampRealistic(ctx) {
        // Base ornamentada
        const brassGrad = ctx.createLinearGradient(0, 45, 0, 65);
        brassGrad.addColorStop(0, '#daa520');
        brassGrad.addColorStop(0.5, '#b8860b');
        brassGrad.addColorStop(1, '#8b7355');
        
        ctx.fillStyle = brassGrad;
        ctx.fillRect(5, 45, 20, 20);
        
        // Detalhes ornamentais na base
        ctx.strokeStyle = '#8b7355';
        ctx.lineWidth = 1;
        for(let i = 0; i < 3; i++) {
            ctx.strokeRect(7, 48 + i*5, 16, 3);
        }
        
        // Haste
        const poleGrad = ctx.createLinearGradient(0, 0, 0, 45);
        poleGrad.addColorStop(0, '#b8860b');
        poleGrad.addColorStop(1, '#8b7355');
        
        ctx.fillStyle = poleGrad;
        ctx.fillRect(12, 0, 6, 45);
        
        // Abajur com tecido
        const shadeGrad = ctx.createRadialGradient(15, -5, 0, 15, -5, 15);
        shadeGrad.addColorStop(0, '#f4f4f4');
        shadeGrad.addColorStop(0.7, '#e8e8e8');
        shadeGrad.addColorStop(1, '#d3d3d3');
        
        ctx.fillStyle = shadeGrad;
        ctx.beginPath();
        ctx.arc(15, -5, 15, 0, Math.PI * 2);
        ctx.fill();
        
        // Textura do tecido
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.lineWidth = 0.5;
        for(let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(15, -5);
            ctx.lineTo(15 + Math.cos(angle) * 12, -5 + Math.sin(angle) * 12);
            ctx.stroke();
        }
        
        // Luz emanando do abajur
        ctx.fillStyle = 'rgba(255, 248, 220, 0.3)';
        ctx.beginPath();
        ctx.arc(15, -5, 20, 0, Math.PI * 2);
        ctx.fill();
    }
    
    renderWhiteSofaRealistic(ctx) {
        // Sofá branco minimalista
        const fabricGrad = ctx.createLinearGradient(0, 0, 0, 25);
        fabricGrad.addColorStop(0, '#ffffff');
        fabricGrad.addColorStop(0.5, '#f8f9fa');
        fabricGrad.addColorStop(1, '#e9ecef');
        
        ctx.fillStyle = fabricGrad;
        ctx.fillRect(0, 0, 80, 25);
        
        // Textura de tecido
        ctx.fillStyle = 'rgba(0, 0, 0, 0.02)';
        for(let i = 0; i < 200; i++) {
            ctx.fillRect(Math.random() * 80, Math.random() * 25, 1, 1);
        }
        
        // Pernas minimalistas
        ctx.fillStyle = '#bdc3c7';
        ctx.fillRect(5, 25, 3, 8);
        ctx.fillRect(72, 25, 3, 8);
    }
    
    renderJapaneseTableRealistic(ctx) {
        // Mesa baixa japonesa
        const woodGrad = ctx.createLinearGradient(0, 0, 0, 3);
        woodGrad.addColorStop(0, '#f5f5dc');
        woodGrad.addColorStop(1, '#ddd');
        
        ctx.fillStyle = woodGrad;
        ctx.fillRect(0, 0, 40, 3);
        
        // Pernas simples
        ctx.fillStyle = '#bdc3c7';
        ctx.fillRect(5, 3, 2, 6);
        ctx.fillRect(33, 3, 2, 6);
    }
    
    renderWoodTableRealistic(ctx) {
        // Mesa rústica com veios de madeira
        const woodGrad = ctx.createLinearGradient(0, 0, 0, 25);
        woodGrad.addColorStop(0, '#deb887');
        woodGrad.addColorStop(0.5, '#cd853f');
        woodGrad.addColorStop(1, '#a0522d');
        
        ctx.fillStyle = woodGrad;
        ctx.fillRect(0, 0, 70, 25);
        
        // Veios da madeira
        ctx.strokeStyle = '#8b4513';
        ctx.lineWidth = 1;
        for(let i = 0; i < 8; i++) {
            ctx.beginPath();
            ctx.moveTo(0, 3 + i*3);
            ctx.lineTo(70, 3 + i*3 + Math.sin(i) * 2);
            ctx.stroke();
        }
        
        // Pernas torneadas
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(8, 25, 8, 20);
        ctx.fillRect(54, 25, 8, 20);
        
        // Detalhes torneados
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        ctx.strokeRect(10, 30, 4, 10);
        ctx.strokeRect(56, 30, 4, 10);
    }
    
    renderLeatherChairRealistic(ctx) {
        // Poltrona de couro marrom
        const leatherGrad = ctx.createLinearGradient(0, 0, 0, 40);
        leatherGrad.addColorStop(0, '#d2691e');
        leatherGrad.addColorStop(0.5, '#a0522d');
        leatherGrad.addColorStop(1, '#8b4513');
        
        ctx.fillStyle = leatherGrad;
        ctx.fillRect(0, 0, 50, 40);
        
        // Textura do couro
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        for(let i = 0; i < 100; i++) {
            ctx.fillRect(Math.random() * 50, Math.random() * 40, 1, 1);
        }
        
        // Braços
        ctx.fillRect(-5, 5, 8, 30);
        ctx.fillRect(47, 5, 8, 30);
    }
    
    renderFloorLampRealistic(ctx) {
        // Luminária de chão moderna
        ctx.strokeStyle = '#95a5a6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(15, 60);
        ctx.stroke();
        
        // Abajur moderno
        ctx.fillStyle = '#ecf0f1';
        ctx.beginPath();
        ctx.arc(15, -10, 12, 0, Math.PI * 2);
        ctx.fill();
        
        // Base
        ctx.fillStyle = '#7f8c8d';
        ctx.fillRect(10, 60, 10, 5);
    }
    
    applyImageFilter(ctx) {
        const filters = {
            moderno: () => {
                ctx.filter = 'contrast(1.2) brightness(1.1) saturate(1.1)';
                ctx.drawImage(ctx.canvas, 0, 0);
                ctx.filter = 'none';
            },
            minimalista: () => {
                ctx.filter = 'brightness(1.3) contrast(0.9) saturate(0.8)';
                ctx.drawImage(ctx.canvas, 0, 0);
                ctx.filter = 'none';
            },
            rustico: () => {
                ctx.filter = 'sepia(0.3) contrast(1.1) brightness(0.95) saturate(1.2)';
                ctx.drawImage(ctx.canvas, 0, 0);
                ctx.filter = 'none';
            },
            vintage: () => {
                ctx.filter = 'sepia(0.5) contrast(1.3) brightness(0.9) hue-rotate(10deg)';
                ctx.drawImage(ctx.canvas, 0, 0);
                ctx.filter = 'none';
            }
        };
        
        const filter = filters[this.selectedStyle];
        if (filter) filter();
    }
    
    draw3DFurniture(ctx, variant) {
        const furniture = {
            moderno: {
                1: () => this.drawModernSofa(ctx),
                2: () => this.drawModernTV(ctx),
                3: () => this.drawModernShelf(ctx)
            },
            minimalista: {
                1: () => this.drawMinimalSofa(ctx),
                2: () => this.drawMinimalTable(ctx),
                3: () => this.drawMinimalPlant(ctx)
            },
            rustico: {
                1: () => this.drawRusticTable(ctx),
                2: () => this.drawFireplace(ctx),
                3: () => this.drawRusticChair(ctx)
            },
            vintage: {
                1: () => this.drawVintageChair(ctx),
                2: () => this.drawVintageFrames(ctx),
                3: () => this.drawVintageLamp(ctx)
            }
        };
        
        const styleGroup = furniture[this.selectedStyle];
        if (styleGroup && styleGroup[variant]) {
            styleGroup[variant]();
        }
    }
    
    drawModernSofa(ctx) {
        // Sombra do sofá
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(82, 237, 96, 8);
        
        // Base do sofá com gradiente
        const gradient = ctx.createLinearGradient(80, 200, 80, 235);
        gradient.addColorStop(0, '#34495e');
        gradient.addColorStop(1, '#2c3e50');
        ctx.fillStyle = gradient;
        ctx.fillRect(80, 200, 100, 35);
        
        // Braços 3D
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(75, 195, 8, 40);
        ctx.fillStyle = '#1a252f';
        ctx.fillRect(75, 195, 3, 40);
        
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(172, 195, 8, 40);
        ctx.fillStyle = '#34495e';
        ctx.fillRect(177, 195, 3, 40);
        
        // Almofadas com volume
        for(let i = 0; i < 3; i++) {
            const x = 90 + i*25;
            const almofadaGrad = ctx.createRadialGradient(x+7, 187, 2, x+7, 187, 10);
            almofadaGrad.addColorStop(0, '#bdc3c7');
            almofadaGrad.addColorStop(1, '#95a5a6');
            ctx.fillStyle = almofadaGrad;
            ctx.fillRect(x, 185, 15, 15);
        }
    }
    
    drawModernTV(ctx) {
        // Sombra da TV
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(252, 147, 76, 4);
        
        // TV com brilho
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(250, 100, 80, 45);
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(252, 102, 76, 41);
        
        // Tela com reflexo
        const screenGrad = ctx.createLinearGradient(255, 105, 325, 140);
        screenGrad.addColorStop(0, '#2c3e50');
        screenGrad.addColorStop(0.3, '#34495e');
        screenGrad.addColorStop(1, '#2c3e50');
        ctx.fillStyle = screenGrad;
        ctx.fillRect(255, 105, 70, 35);
        
        // Suporte
        ctx.fillStyle = '#34495e';
        ctx.fillRect(285, 145, 10, 20);
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(280, 163, 20, 3);
    }
    
    drawMinimalPlant(ctx) {
        // Vaso com gradiente
        const vasoGrad = ctx.createLinearGradient(312, 215, 328, 235);
        vasoGrad.addColorStop(0, '#bdc3c7');
        vasoGrad.addColorStop(1, '#95a5a6');
        ctx.fillStyle = vasoGrad;
        ctx.fillRect(312, 215, 16, 20);
        
        // Folhas com texturas
        ctx.fillStyle = '#27ae60';
        ctx.beginPath();
        ctx.ellipse(320, 195, 15, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Folhas menores
        ctx.fillStyle = '#2ecc71';
        ctx.beginPath();
        ctx.ellipse(310, 185, 8, 12, -0.5, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.ellipse(330, 190, 6, 10, 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // Nervuras das folhas
        ctx.strokeStyle = '#229954';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(320, 180);
        ctx.lineTo(320, 210);
        ctx.stroke();
    }
    
    drawFireplace(ctx) {
        // Sombra da lareira
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(282, 232, 56, 8);
        
        // Estrutura de pedra com textura
        ctx.fillStyle = '#5d4e75';
        ctx.fillRect(280, 150, 60, 80);
        
        // Pedras individuais
        ctx.fillStyle = '#696969';
        for(let i = 0; i < 3; i++) {
            for(let j = 0; j < 4; j++) {
                ctx.fillRect(285 + j*12, 155 + i*18, 10, 15);
                ctx.fillStyle = '#7f8c8d';
                ctx.fillRect(286 + j*12, 156 + i*18, 8, 2);
                ctx.fillStyle = '#696969';
            }
        }
        
        // Abertura da lareira
        ctx.fillStyle = '#2c1810';
        ctx.fillRect(290, 160, 40, 30);
        
        // Fogo simulado
        ctx.fillStyle = 'rgba(231, 76, 60, 0.8)';
        ctx.beginPath();
        ctx.ellipse(310, 175, 15, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'rgba(241, 196, 15, 0.6)';
        ctx.beginPath();
        ctx.ellipse(310, 175, 8, 5, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    
    addLightingEffects(ctx, variant) {
        // Efeitos de luz baseados no estilo
        if (this.selectedStyle === 'moderno') {
            // Luz LED ambiente
            ctx.fillStyle = 'rgba(241, 196, 15, 0.1)';
            ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        }
    }
    
    addRealisticShadows(ctx, variant) {
        // Sombras projetadas dos objetos
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        
        if (this.selectedStyle === 'moderno' && variant === 1) {
            // Sombra do sofá na parede
            ctx.fillRect(75, 180, 110, 5);
        }
    }
    
    drawModernShelf(ctx) {
        // Prateleiras flutuantes com sombra
        for(let i = 0; i < 3; i++) {
            const y = 120 + i*20;
            // Sombra
            ctx.fillStyle = 'rgba(0,0,0,0.2)';
            ctx.fillRect(302, y+10, 56, 2);
            // Prateleira
            ctx.fillStyle = '#34495e';
            ctx.fillRect(300, y, 60, 8);
            ctx.fillStyle = '#2c3e50';
            ctx.fillRect(300, y, 60, 2);
        }
    }
    
    drawMinimalSofa(ctx) {
        // Sofá minimalista com pernas expostas
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        ctx.fillRect(92, 237, 76, 6);
        
        ctx.fillStyle = '#ecf0f1';
        ctx.fillRect(90, 210, 80, 25);
        
        // Pernas minimalistas
        ctx.fillStyle = '#bdc3c7';
        ctx.fillRect(95, 235, 3, 8);
        ctx.fillRect(162, 235, 3, 8);
    }
    
    drawMinimalTable(ctx) {
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        ctx.fillRect(112, 255, 36, 4);
        
        ctx.fillStyle = '#d5dbdb';
        ctx.fillRect(110, 250, 40, 3);
        ctx.fillRect(115, 253, 3, 6);
        ctx.fillRect(142, 253, 3, 6);
    }
    
    drawRusticTable(ctx) {
        // Mesa rústica com textura de madeira
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(102, 247, 66, 8);
        
        ctx.fillStyle = '#a0522d';
        ctx.fillRect(100, 220, 70, 25);
        
        // Textura da madeira
        ctx.strokeStyle = '#8b4513';
        ctx.lineWidth = 1;
        for(let i = 0; i < 5; i++) {
            ctx.beginPath();
            ctx.moveTo(105, 225 + i*4);
            ctx.lineTo(165, 225 + i*4);
            ctx.stroke();
        }
        
        // Pernas torneadas
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(108, 245, 8, 20);
        ctx.fillRect(154, 245, 8, 20);
    }
    
    drawRusticChair(ctx) {
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(202, 222, 46, 6);
        
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(200, 180, 50, 40);
        ctx.fillRect(195, 175, 8, 45);
    }
    
    drawVintageChair(ctx) {
        // Poltrona vitoriana com detalhes
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(252, 222, 51, 8);
        
        ctx.fillStyle = '#8b0000';
        ctx.fillRect(250, 180, 55, 40);
        ctx.fillRect(255, 160, 45, 25);
        
        // Botões capitonê
        ctx.fillStyle = '#daa520';
        for(let i = 0; i < 2; i++) {
            for(let j = 0; j < 2; j++) {
                ctx.beginPath();
                ctx.arc(265 + i*15, 170 + j*10, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
    
    drawVintageFrames(ctx) {
        // Molduras ornamentadas
        ctx.strokeStyle = '#daa520';
        ctx.lineWidth = 4;
        ctx.strokeRect(60, 90, 40, 30);
        ctx.strokeRect(120, 90, 40, 30);
        
        // Ornamentos nos cantos
        ctx.fillStyle = '#daa520';
        ctx.beginPath();
        ctx.arc(62, 92, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(98, 92, 3, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawVintageLamp(ctx) {
        // Luminária vintage com base ornamentada
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(315, 162, 10, 4);
        
        ctx.fillStyle = '#daa520';
        ctx.beginPath();
        ctx.arc(320, 100, 15, 0, Math.PI * 2);
        ctx.fill();
        
        // Haste ornamentada
        ctx.strokeStyle = '#b8860b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(320, 115);
        ctx.lineTo(320, 160);
        ctx.stroke();
        
        // Base decorativa
        ctx.fillStyle = '#b8860b';
        ctx.fillRect(315, 160, 10, 5);
    }
    
    getFurnitureUrls(variant) {
        const furniture = {
            moderno: {
                1: [
                    { type: 'sofa', url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=100&h=60&fit=crop', x: 80, y: 200, width: 100, height: 60 },
                    { type: 'table', url: 'https://images.unsplash.com/photo-1549497538-303791108f95?w=80&h=40&fit=crop', x: 120, y: 240, width: 80, height: 40 }
                ],
                2: [
                    { type: 'lamp', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=80&fit=crop', x: 300, y: 120, width: 60, height: 80 },
                    { type: 'tv', url: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=100&h=60&fit=crop', x: 250, y: 100, width: 100, height: 60 }
                ],
                3: [
                    { type: 'shelf', url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=80&h=100&fit=crop', x: 300, y: 120, width: 80, height: 100 }
                ]
            },
            minimalista: {
                1: [
                    { type: 'sofa', url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=100&h=50&fit=crop', x: 90, y: 210, width: 100, height: 50 },
                    { type: 'plant', url: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=40&h=60&fit=crop', x: 320, y: 180, width: 40, height: 60 }
                ],
                2: [
                    { type: 'table', url: 'https://images.unsplash.com/photo-1549497538-303791108f95?w=60&h=30&fit=crop', x: 110, y: 250, width: 60, height: 30 }
                ],
                3: [
                    { type: 'decor', url: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=80&h=60&fit=crop', x: 200, y: 120, width: 80, height: 60 }
                ]
            },
            rustico: {
                1: [
                    { type: 'table', url: 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=80&h=50&fit=crop', x: 100, y: 220, width: 80, height: 50 }
                ],
                2: [
                    { type: 'fireplace', url: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=80&h=100&fit=crop', x: 280, y: 150, width: 80, height: 100 }
                ],
                3: [
                    { type: 'chair', url: 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=60&h=80&fit=crop', x: 200, y: 180, width: 60, height: 80 }
                ]
            },
            vintage: {
                1: [
                    { type: 'chair', url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=70&h=80&fit=crop', x: 250, y: 180, width: 70, height: 80 }
                ],
                2: [
                    { type: 'frame', url: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=60&h=80&fit=crop', x: 60, y: 90, width: 60, height: 80 }
                ],
                3: [
                    { type: 'lamp', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=70&fit=crop', x: 320, y: 120, width: 50, height: 70 }
                ]
            }
        };
        
        return furniture[this.selectedStyle]?.[variant] || [];
    }
    
    addModernElements(ctx) {
        // Sofá moderno com almofadas
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(80, 200, 100, 35);
        ctx.fillRect(75, 195, 8, 40);
        ctx.fillRect(172, 195, 8, 40);
        // Almofadas
        ctx.fillStyle = '#34495e';
        ctx.fillRect(90, 190, 15, 15);
        ctx.fillRect(120, 190, 15, 15);
        ctx.fillRect(150, 190, 15, 15);
        
        // Mesa de centro com pernas
        ctx.fillStyle = '#ecf0f1';
        ctx.fillRect(100, 240, 60, 4);
        ctx.fillStyle = '#bdc3c7';
        ctx.fillRect(105, 244, 3, 15);
        ctx.fillRect(152, 244, 3, 15);
        
        // TV moderna na parede
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(250, 100, 80, 45);
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(285, 145, 10, 20);
    }
    
    addModernLighting(ctx) {
        // Luminária de pé moderna
        ctx.strokeStyle = '#95a5a6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(320, 160);
        ctx.lineTo(320, 220);
        ctx.stroke();
        // Abajur
        ctx.fillStyle = '#ecf0f1';
        ctx.beginPath();
        ctx.arc(320, 150, 12, 0, Math.PI * 2);
        ctx.fill();
        
        // Spots embutidos
        ctx.fillStyle = '#f39c12';
        for(let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(100 + i*60, 30, 4, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    addModernFurniture(ctx) {
        // Estante moderna
        ctx.strokeStyle = '#34495e';
        ctx.lineWidth = 2;
        ctx.strokeRect(300, 120, 50, 100);
        ctx.strokeRect(300, 150, 50, 1);
        ctx.strokeRect(300, 180, 50, 1);
        
        // Vaso decorativo
        ctx.fillStyle = '#27ae60';
        ctx.beginPath();
        ctx.arc(325, 140, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(322, 148, 6, 12);
        
        // Quadro abstrato
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(50, 80, 40, 30);
        ctx.fillStyle = '#3498db';
        ctx.fillRect(60, 90, 20, 10);
    }
    
    addMinimalistElements(ctx) {
        // Sofá minimalista com pernas
        ctx.fillStyle = '#ecf0f1';
        ctx.fillRect(90, 210, 80, 25);
        ctx.fillStyle = '#bdc3c7';
        ctx.fillRect(95, 235, 3, 8);
        ctx.fillRect(162, 235, 3, 8);
        
        // Mesa de centro japonesa
        ctx.fillStyle = '#d5dbdb';
        ctx.fillRect(110, 250, 40, 3);
        ctx.fillRect(115, 253, 3, 6);
        ctx.fillRect(142, 253, 3, 6);
        
        // Planta monstera
        ctx.fillStyle = '#27ae60';
        ctx.beginPath();
        ctx.ellipse(320, 195, 15, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        // Folhas
        ctx.beginPath();
        ctx.ellipse(310, 185, 8, 12, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(330, 190, 6, 10, 0.3, 0, Math.PI * 2);
        ctx.fill();
        // Vaso
        ctx.fillStyle = '#95a5a6';
        ctx.fillRect(312, 215, 16, 20);
    }
    
    addMinimalistFurniture(ctx) {
        // Estante minimalista
        ctx.strokeStyle = '#95a5a6';
        ctx.lineWidth = 2;
        ctx.strokeRect(300, 100, 60, 80);
        ctx.strokeRect(300, 130, 60, 1);
        ctx.strokeRect(300, 150, 60, 1);
    }
    
    addMinimalistDecor(ctx) {
        // Linhas limpas na parede
        ctx.strokeStyle = 'rgba(149, 165, 166, 0.5)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(50, 120);
        ctx.lineTo(200, 120);
        ctx.stroke();
    }
    
    addRusticElements(ctx) {
        // Viga de madeira com textura
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(0, 70, ctx.canvas.width, 12);
        ctx.fillStyle = '#654321';
        for(let i = 0; i < 20; i++) {
            ctx.fillRect(i*20, 72, 2, 8);
        }
        
        // Mesa rústica com detalhes
        ctx.fillStyle = '#a0522d';
        ctx.fillRect(100, 220, 70, 25);
        // Pernas torneadas
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(108, 245, 8, 20);
        ctx.fillRect(154, 245, 8, 20);
        // Detalhes da madeira
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 1;
        for(let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(105, 225 + i*5);
            ctx.lineTo(165, 225 + i*5);
            ctx.stroke();
        }
        
        // Lareira de pedra
        ctx.fillStyle = '#696969';
        ctx.fillRect(280, 150, 60, 80);
        ctx.fillStyle = '#2c1810';
        ctx.fillRect(290, 160, 40, 30);
        // Chaminé
        ctx.fillStyle = '#5d4e75';
        ctx.fillRect(295, 120, 30, 40);
    }
    
    addRusticTextures(ctx) {
        // Lareira de pedra
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(280, 150, 60, 80);
        ctx.fillStyle = '#2c1810';
        ctx.fillRect(290, 160, 40, 30);
        
        // Madeira nas paredes
        ctx.fillStyle = 'rgba(139, 69, 19, 0.3)';
        for(let i = 0; i < 20; i++) {
            ctx.fillRect(i*20, 0, 2, ctx.canvas.height);
        }
    }
    
    addRusticFurniture(ctx) {
        // Poltrona de couro
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(200, 180, 50, 40);
        ctx.fillRect(195, 175, 8, 45);
        
        // Tapete rústico
        ctx.fillStyle = 'rgba(160, 82, 45, 0.6)';
        ctx.fillRect(80, 260, 120, 30);
    }
    
    addVintageElements(ctx) {
        // Poltrona vitoriana
        ctx.fillStyle = '#8b0000';
        ctx.fillRect(250, 180, 55, 40);
        // Braços curvos
        ctx.beginPath();
        ctx.arc(248, 190, 8, 0, Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(307, 190, 8, 0, Math.PI);
        ctx.fill();
        // Encosto alto
        ctx.fillRect(255, 160, 45, 25);
        // Botões capitonê
        ctx.fillStyle = '#daa520';
        ctx.beginPath();
        ctx.arc(270, 175, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(285, 175, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Mesa com pernas torneadas
        ctx.fillStyle = '#654321';
        ctx.fillRect(100, 230, 60, 20);
        // Pernas com detalhes
        ctx.fillRect(108, 250, 6, 15);
        ctx.fillRect(146, 250, 6, 15);
        // Ornamentos
        ctx.fillStyle = '#daa520';
        ctx.fillRect(110, 252, 2, 2);
        ctx.fillRect(148, 252, 2, 2);
    }
    
    addVintageColors(ctx) {
        // Papel de parede vintage
        ctx.fillStyle = 'rgba(139, 0, 139, 0.2)';
        for(let i = 0; i < 8; i++) {
            for(let j = 0; j < 4; j++) {
                ctx.beginPath();
                ctx.arc(50 + i*40, 80 + j*40, 6, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        // Molduras douradas
        ctx.strokeStyle = '#daa520';
        ctx.lineWidth = 3;
        ctx.strokeRect(60, 90, 40, 30);
        ctx.strokeRect(120, 90, 40, 30);
    }
    
    addVintageFurniture(ctx) {
        // Luminária vintage
        ctx.fillStyle = '#daa520';
        ctx.beginPath();
        ctx.arc(320, 100, 15, 0, Math.PI * 2);
        ctx.fill();
        
        // Haste da luminária
        ctx.strokeStyle = '#b8860b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(320, 115);
        ctx.lineTo(320, 160);
        ctx.stroke();
        
        // Cômoda vintage
        ctx.fillStyle = '#654321';
        ctx.fillRect(50, 200, 60, 40);
        ctx.fillStyle = '#daa520';
        ctx.fillRect(55, 210, 8, 3);
        ctx.fillRect(55, 225, 8, 3);
    }
    

    

    

    
    loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }
    

    
    addStyleBadge(ctx, variant) {
        // Badge no canto inferior direito
        const badgeText = `${this.selectedStyle.toUpperCase()} ${variant}`;
        const badgeWidth = 120;
        const badgeHeight = 30;
        const x = ctx.canvas.width - badgeWidth - 10;
        const y = ctx.canvas.height - badgeHeight - 10;
        
        // Fundo do badge
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(x, y, badgeWidth, badgeHeight);
        
        // Texto do badge
        ctx.fillStyle = 'white';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(badgeText, x + badgeWidth/2, y + badgeHeight/2 + 4);
    }

    renderDesigns(designs) {
        const container = document.getElementById('resultsContainer');
        
        let html = '<div class="grid gap-6">';
        
        designs.forEach(design => {
            html += `
                <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                    <div class="relative">
                        <img src="${design.image}" alt="${design.name}" class="w-full h-48 object-cover" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyNCIgZmlsbD0iIzY2NzNiZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkRlc2lnbjwvdGV4dD48L3N2Zz4='">
                        <div class="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 flex items-center">
                            <span class="text-yellow-500 text-lg">⭐</span>
                            <span class="text-sm font-semibold ml-1">${design.rating}</span>
                        </div>
                        <div class="absolute top-4 left-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                            Design ${design.id}
                        </div>
                        <div class="absolute bottom-4 left-4 bg-black/70 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm font-bold">
                            ${design.name}
                        </div>
                    </div>
                    
                    <div class="p-6">
                        <p class="text-gray-600 dark:text-gray-100 mb-4 leading-relaxed">${design.description}</p>
                        
                        <div class="mb-6">
                            <h4 class="font-bold text-gray-800 dark:text-white mb-3 flex items-center">
                                <span class="text-purple-600 mr-2">✨</span> Características
                            </h4>
                            <div class="grid grid-cols-2 gap-2">`;
                                
            design.features.forEach(feature => {
                html += `<div class="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 px-3 py-2 rounded-lg text-sm font-medium text-purple-800 flex items-center">
                    <span class="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>${feature}
                </div>`;
            });
            
            html += `
                            </div>
                        </div>
                        
                        <div class="border-t pt-4">
                            <div class="flex justify-between items-center mb-4">
                                <div class="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                                    R$ ${design.price.toLocaleString('pt-BR')}
                                </div>
                                <div class="text-sm text-gray-500 dark:text-gray-200">
                                    💳 Parcelamento disponível
                                </div>
                            </div>
                            
                            <div class="grid grid-cols-2 gap-3">
                                <button onclick="window.aiDesigner.showDetails(${design.id})" class="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-4 py-3 rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all font-semibold flex items-center justify-center">
                                    <span class="mr-2">👁️</span> Ver Detalhes
                                </button>
                                <button onclick="window.aiDesigner.hire(${design.id})" class="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-3 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all font-semibold flex items-center justify-center">
                                    <span class="mr-2">🚀</span> Contratar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>`;
        });
        
        html += `
            </div>
            <div class="mt-8 text-center">
                <button onclick="window.aiDesigner.generateDesigns()" class="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-2xl hover:scale-105 transition-all font-bold text-lg shadow-lg">
                    🔄 Gerar Mais Variações
                </button>
            </div>`;
            
        container.innerHTML = html;
    }

    showLoading(show) {
        const spinner = document.getElementById('loadingSpinner');
        const container = document.getElementById('resultsContainer');
        
        if (show) {
            spinner.classList.remove('hidden');
            container.style.display = 'none';
        } else {
            spinner.classList.add('hidden');
            container.style.display = 'block';
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    showDetails(designId) {
        const design = this.lastGeneratedDesigns?.find(d => d.id === designId);
        if (!design) return;

        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4';
        modal.innerHTML = `
            <div class="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div class="p-6">
                    <div class="flex justify-between items-center mb-6">
                        <h2 class="text-2xl font-bold text-gray-800 dark:text-white">${design.name}</h2>
                        <button onclick="this.closest('.fixed').remove()" class="text-gray-500 dark:text-gray-200 hover:text-gray-700 dark:hover:text-white text-2xl">&times;</button>
                    </div>
                    
                    <img src="${design.image}" alt="${design.name}" class="w-full rounded-xl mb-6">
                    
                    <div class="space-y-4">
                        <div>
                            <h3 class="font-bold text-lg mb-2">📋 Descrição Completa</h3>
                            <p class="text-gray-600 dark:text-gray-100">${design.description}</p>
                        </div>
                        
                        <div>
                            <h3 class="font-bold text-lg mb-2">✨ Características Incluídas</h3>
                            <div class="grid grid-cols-1 gap-2">
                                ${design.features.map(feature => `
                                    <div class="bg-purple-50 border border-purple-200 px-4 py-2 rounded-lg flex items-center">
                                        <span class="text-purple-600 mr-2">✓</span>${feature}
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        
                        <div>
                            <h3 class="font-bold text-lg mb-2">💰 Detalhes do Investimento</h3>
                            <div class="bg-green-50 border border-green-200 p-4 rounded-lg">
                                <div class="text-2xl font-bold text-green-600 mb-2">R$ ${design.price.toLocaleString('pt-BR')}</div>
                                <div class="text-sm text-gray-600">
                                    <p>• Parcelamento em até 12x sem juros</p>
                                    <p>• Garantia de 2 anos</p>
                                    <p>• Suporte técnico incluso</p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="pt-4 border-t">
                            <button onclick="window.aiDesigner.hire(${design.id}); this.closest('.fixed').remove()" class="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-bold hover:from-green-600 hover:to-emerald-700 transition-all">
                                🚀 Contratar Agora
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });
    }

    hire(designId) {
        const design = this.lastGeneratedDesigns?.find(d => d.id === designId);
        if (!design) return;

        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4';
        modal.innerHTML = `
            <div class="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full">
                <div class="p-6">
                    <div class="text-center mb-6">
                        <div class="text-6xl mb-4">🎉</div>
                        <h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-2">Contratação Iniciada!</h2>
                        <p class="text-gray-600 dark:text-gray-100">Você escolheu: <strong>${design.name}</strong></p>
                    </div>
                    
                    <div class="bg-gray-50 rounded-xl p-4 mb-6">
                        <h3 class="font-bold mb-2">📞 Próximos Passos:</h3>
                        <ul class="text-sm text-gray-600 space-y-1">
                            <li>• Nossa equipe entrará em contato em 24h</li>
                            <li>• Agendaremos uma visita técnica</li>
                            <li>• Apresentaremos o cronograma detalhado</li>
                            <li>• Início dos trabalhos em até 7 dias</li>
                        </ul>
                    </div>
                    
                    <div class="text-center">
                        <div class="text-2xl font-bold text-green-600 mb-4">R$ ${design.price.toLocaleString('pt-BR')}</div>
                        <button onclick="window.open('https://wa.me/message/KNSHISJA3H25K1', '_blank'); this.closest('.fixed').remove()" class="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-xl font-bold hover:scale-105 transition-all">
                            ✅ Confirmar Contratação
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });
    }
    
    setupTheme() {
        if (this.darkMode) {
            document.documentElement.classList.add('dark');
        }
    }
    
    toggleTheme() {
        this.darkMode = !this.darkMode;
        document.documentElement.classList.toggle('dark');
        localStorage.setItem('darkMode', this.darkMode);
    }
    
    canGenerateDesign() {
        const limits = { free: 3, pro: 50, enterprise: 999 };
        return this.designsUsed < limits[this.userPlan];
    }
    
    incrementUsage() {
        this.designsUsed++;
        localStorage.setItem('designsUsed', this.designsUsed);
        this.updatePlanDisplay();
    }
    
    updatePlanDisplay() {
        const planBadge = document.getElementById('planBadge');
        const usageCounter = document.getElementById('usageCounter');
        
        const plans = {
            free: { name: 'FREE PLAN', limit: 3 },
            pro: { name: 'PRO PLAN', limit: 50 },
            enterprise: { name: 'ENTERPRISE', limit: 999 }
        };
        
        // Atualizar plano do auth manager
        if (window.authManager) {
            this.userPlan = window.authManager.getCurrentPlan();
        }
        
        const plan = plans[this.userPlan];
        if (planBadge) planBadge.textContent = plan.name;
        if (usageCounter) usageCounter.textContent = `${this.designsUsed}/${plan.limit} designs`;
        
        // Mostrar/ocultar botão de teste grátis
        const trialBtn = document.getElementById('startTrialBtn');
        if (trialBtn && window.authManager) {
            const user = window.authManager.user;
            if (user && !user.trialUsed && this.userPlan === 'free') {
                trialBtn.classList.remove('hidden');
            } else {
                trialBtn.classList.add('hidden');
            }
        }
    }
    
    showLoginRequiredModal() {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4';
        modal.innerHTML = `
            <div class="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6">
                <div class="text-center">
                    <div class="text-6xl mb-4">🔐</div>
                    <h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-4">Login Necessário</h2>
                    <p class="text-gray-600 dark:text-gray-300 mb-6">Faça login ou crie uma conta para gerar designs!</p>
                    
                    <div class="space-y-3">
                        <button onclick="window.authManager.showAuthModal('register'); this.closest('.fixed').remove()" class="w-full bg-purple-600 text-white py-3 rounded-xl hover:bg-purple-700 transition-all font-semibold">
                            Criar Conta Grátis
                        </button>
                        <button onclick="window.authManager.showAuthModal('login'); this.closest('.fixed').remove()" class="w-full bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-white py-3 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-500 transition-all">
                            Já Tenho Conta
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }
    
    showUpgradeModal() {
        const user = window.authManager.user;
        const canStartTrial = user && !user.trialUsed;
        
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4';
        modal.innerHTML = `
            <div class="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6">
                <div class="text-center">
                    <div class="text-6xl mb-4">🚀</div>
                    <h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-4">Limite Atingido</h2>
                    <p class="text-gray-600 dark:text-gray-300 mb-6">Você atingiu seu limite mensal. ${canStartTrial ? 'Inicie seu teste grátis ou' : ''} Faça upgrade para continuar!</p>
                    
                    <div class="space-y-3">
                        ${canStartTrial ? `
                            <button onclick="window.authManager.startFreeTrial(); this.closest('.fixed').remove(); window.aiDesigner.updatePlanDisplay()" class="w-full bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 transition-all font-semibold">
                                🎆 Iniciar Teste Grátis (7 dias)
                            </button>
                        ` : ''}
                        <button onclick="window.location.href='pricing.html'" class="w-full bg-purple-600 text-white py-3 rounded-xl hover:bg-purple-700 transition-all font-semibold">
                            Ver Planos
                        </button>
                        <button onclick="this.closest('.fixed').remove()" class="w-full bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-white py-3 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-500 transition-all">
                            Talvez Depois
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }
}

// Inicializar a aplicação
document.addEventListener('DOMContentLoaded', () => {
    window.aiDesigner = new AIInteriorDesigner();
});