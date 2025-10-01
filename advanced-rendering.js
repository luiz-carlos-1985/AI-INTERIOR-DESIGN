// Métodos avançados de renderização PBR
AIInteriorDesigner.prototype.renderPBRModernSofa = function(ctx, transform) {
    // Material: Couro sintético com subsurface scattering
    const leatherMaterial = this.createPBRMaterial({
        baseColor: [0.2, 0.25, 0.3],
        metallic: 0.1,
        roughness: 0.4,
        subsurface: 0.3
    });
    
    // Geometria do sofá com múltiplas camadas
    this.renderLayeredGeometry(ctx, [
        // Base principal
        { type: 'box', x: 0, y: 0, w: 100, h: 35, material: leatherMaterial },
        // Braços com curvatura
        { type: 'curved_arm', x: -5, y: -5, w: 8, h: 40, curve: 0.3 },
        { type: 'curved_arm', x: 97, y: -5, w: 8, h: 40, curve: -0.3 },
        // Almofadas com deformação física
        { type: 'cushion', x: 15, y: -15, w: 20, h: 15, deformation: 0.2 },
        { type: 'cushion', x: 40, y: -15, w: 20, h: 15, deformation: 0.15 },
        { type: 'cushion', x: 65, y: -15, w: 20, h: 15, deformation: 0.18 }
    ], transform);
    
    // Adicionar costuras com normal mapping
    this.addNormalMappedDetails(ctx, 'leather_stitching', transform);
};

AIInteriorDesigner.prototype.renderPBRGlassTable = function(ctx, transform) {
    // Material: Vidro com refração e reflexão
    const glassMaterial = this.createPBRMaterial({
        baseColor: [0.95, 0.95, 0.98],
        metallic: 0.0,
        roughness: 0.02,
        transmission: 0.9,
        ior: 1.52
    });
    
    // Tampo de vidro com espessura
    this.renderGlassPlane(ctx, {
        x: 0, y: 0, w: 60, h: 4,
        thickness: 2,
        material: glassMaterial,
        caustics: true
    }, transform);
    
    // Pernas metálicas com anisotropia
    const metalMaterial = this.createPBRMaterial({
        baseColor: [0.7, 0.7, 0.75],
        metallic: 0.9,
        roughness: 0.1,
        anisotropy: 0.8
    });
    
    this.renderMetalLegs(ctx, [
        { x: 5, y: 4, w: 3, h: 16 },
        { x: 52, y: 4, w: 3, h: 16 }
    ], metalMaterial, transform);
};

AIInteriorDesigner.prototype.renderPBRPlant = function(ctx, transform) {
    // Sistema de partículas para folhas
    const leafSystem = this.createParticleSystem({
        count: 24,
        basePosition: [15, 20],
        spread: 15,
        leafShape: 'monstera'
    });
    
    // Material orgânico com translucência
    const leafMaterial = this.createPBRMaterial({
        baseColor: [0.15, 0.6, 0.2],
        metallic: 0.0,
        roughness: 0.7,
        subsurface: 0.4,
        transmission: 0.3
    });
    
    // Renderizar cada folha com variação
    leafSystem.particles.forEach((leaf, i) => {
        const variation = {
            scale: 0.8 + Math.sin(i) * 0.3,
            rotation: (i / leafSystem.count) * Math.PI * 2,
            bend: Math.sin(i * 0.5) * 0.2
        };
        
        this.renderOrganicLeaf(ctx, leaf, leafMaterial, variation, transform);
    });
    
    // Vaso cerâmico com micro-detalhes
    const ceramicMaterial = this.createPBRMaterial({
        baseColor: [0.9, 0.9, 0.85],
        metallic: 0.0,
        roughness: 0.3,
        clearcoat: 0.8
    });
    
    this.renderCeramicPot(ctx, {
        x: 10, y: 35, w: 20, h: 20,
        material: ceramicMaterial,
        microDetails: true
    }, transform);
};

AIInteriorDesigner.prototype.renderPBRFireplace = function(ctx, transform) {
    // Pedras individuais com displacement mapping
    const stoneVariations = [
        { color: [0.4, 0.4, 0.45], roughness: 0.8 },
        { color: [0.45, 0.42, 0.4], roughness: 0.75 },
        { color: [0.38, 0.4, 0.42], roughness: 0.85 }
    ];
    
    // Renderizar padrão de pedras com variação procedural
    for(let row = 0; row < 6; row++) {
        for(let col = 0; col < 5; col++) {
            const stoneType = (row + col) % stoneVariations.length;
            const stone = stoneVariations[stoneType];
            
            const stoneMaterial = this.createPBRMaterial({
                baseColor: stone.color,
                metallic: 0.0,
                roughness: stone.roughness,
                normal: this.generateStoneNormal(row, col)
            });
            
            this.renderDisplacedStone(ctx, {
                x: col * 12, y: row * 13,
                w: 11, h: 12,
                displacement: this.generateStoneDisplacement(row, col)
            }, stoneMaterial, transform);
        }
    }
    
    // Fogo volumétrico com simulação de fluidos
    this.renderVolumetricFire(ctx, {
        x: 10, y: 15, w: 40, h: 25,
        intensity: 0.8,
        turbulence: 0.6,
        temperature: 1200
    }, transform);
};

AIInteriorDesigner.prototype.renderPBRVictorianChair = function(ctx, transform) {
    // Veludo com fibras microscópicas
    const velvetMaterial = this.createPBRMaterial({
        baseColor: [0.55, 0.0, 0.0],
        metallic: 0.0,
        roughness: 0.9,
        subsurface: 0.2,
        sheen: 0.8,
        sheenTint: [0.8, 0.2, 0.2]
    });
    
    // Estrutura principal com curvatura complexa
    this.renderCurvedUpholstery(ctx, {
        seat: { x: 0, y: 20, w: 55, h: 35, curve: 0.1 },
        backrest: { x: 5, y: 0, w: 45, h: 25, curve: 0.2 },
        arms: [
            { x: -2, y: 15, w: 8, h: 25, curve: 0.4 },
            { x: 49, y: 15, w: 8, h: 25, curve: -0.4 }
        ]
    }, velvetMaterial, transform);
    
    // Botões capitonê com deformação de tecido
    const buttonPositions = [
        [15, 10], [30, 10], [45, 10],
        [15, 25], [30, 25], [45, 25]
    ];
    
    buttonPositions.forEach(([x, y]) => {
        this.renderCapitoneButton(ctx, x, y, {
            material: this.createPBRMaterial({
                baseColor: [0.85, 0.7, 0.2],
                metallic: 0.8,
                roughness: 0.2
            }),
            fabricDeformation: 0.3
        }, transform);
    });
    
    // Madeira ornamentada com entalhes
    const woodMaterial = this.createPBRMaterial({
        baseColor: [0.4, 0.25, 0.15],
        metallic: 0.0,
        roughness: 0.6,
        clearcoat: 0.7
    });
    
    this.renderCarvedWoodLegs(ctx, [
        { x: 5, y: 55, w: 6, h: 15, carving: 'victorian_spiral' },
        { x: 44, y: 55, w: 6, h: 15, carving: 'victorian_spiral' }
    ], woodMaterial, transform);
};

// Métodos auxiliares para renderização PBR
AIInteriorDesigner.prototype.createPBRMaterial = function(properties) {
    return {
        baseColor: properties.baseColor || [0.5, 0.5, 0.5],
        metallic: properties.metallic || 0.0,
        roughness: properties.roughness || 0.5,
        subsurface: properties.subsurface || 0.0,
        transmission: properties.transmission || 0.0,
        ior: properties.ior || 1.5,
        clearcoat: properties.clearcoat || 0.0,
        sheen: properties.sheen || 0.0,
        anisotropy: properties.anisotropy || 0.0
    };
};

AIInteriorDesigner.prototype.addRayTracedShadows = function(ctx, obj, transform, lighting) {
    // Calcular sombras usando ray tracing simplificado
    const shadowRays = 16;
    const shadowSoftness = 3;
    
    for(let i = 0; i < shadowRays; i++) {
        const angle = (i / shadowRays) * Math.PI * 2;
        const rayX = Math.cos(angle) * shadowSoftness;
        const rayY = Math.sin(angle) * shadowSoftness;
        
        const shadowOpacity = this.calculateShadowOpacity(
            obj.x + rayX, obj.y + rayY,
            lighting.sourceX, lighting.sourceY,
            transform.depth
        );
        
        if(shadowOpacity > 0) {
            ctx.fillStyle = `rgba(0, 0, 0, ${shadowOpacity * 0.1})`;
            ctx.fillRect(
                obj.x + rayX + transform.translateX,
                obj.y + rayY + transform.translateY + 35 * transform.scaleY,
                60 * transform.scaleX,
                8 * transform.scaleY
            );
        }
    }
};

AIInteriorDesigner.prototype.addEnvironmentReflections = function(ctx, obj, transform) {
    // Adicionar reflexões baseadas no ambiente
    const reflectionStrength = 0.1;
    
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(255, 255, 255, ${reflectionStrength})`;
    
    // Reflexão da luz ambiente
    ctx.fillRect(
        obj.x + 5,
        obj.y + 5,
        20 * transform.scaleX,
        10 * transform.scaleY
    );
    
    ctx.globalCompositeOperation = 'source-over';
};