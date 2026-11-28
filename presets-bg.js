/**
 * TikTok Auto-Video Studio — 10 Vídeos Satisfatórios Reais em HD (MP4) Pré-Definidos
 * Carregados diretamente em HD com CORS liberado (zero taint no Canvas, zero upload necessário).
 */
(function () {
  const PRESETS = [
    {
      id: 'sat-ink-swirl',
      name: 'Tinta Colorida na Água',
      tag: 'Satisfatório HD',
      defaultOn: true,
      videoUrl: 'https://assets.mixkit.co/videos/47176/47176-720.mp4',
      thumbUrl: 'https://assets.mixkit.co/videos/47176/47176-thumb-360-0.jpg'
    },
    {
      id: 'sat-thick-fluid',
      name: 'Tinta em Líquido Grosso',
      tag: 'Slime / Fluido HD',
      defaultOn: true,
      videoUrl: 'https://assets.mixkit.co/videos/44821/44821-720.mp4',
      thumbUrl: 'https://assets.mixkit.co/videos/44821/44821-thumb-360-0.jpg'
    },
    {
      id: 'sat-dark-liquid',
      name: 'Mármore Líquido Escuro',
      tag: 'Satisfatório Dark',
      defaultOn: true,
      videoUrl: 'https://assets.mixkit.co/videos/44818/44818-720.mp4',
      thumbUrl: 'https://assets.mixkit.co/videos/44818/44818-thumb-360-0.jpg'
    },
    {
      id: 'sat-paint-mix',
      name: 'Misturando Tinta na Paleta',
      tag: 'ASMR Visual HD',
      defaultOn: true,
      videoUrl: 'https://assets.mixkit.co/videos/41611/41611-720.mp4',
      thumbUrl: 'https://assets.mixkit.co/videos/41611/41611-thumb-360-0.jpg'
    },
    {
      id: 'sat-blue-ink',
      name: 'Tinta Azul Subaquática',
      tag: 'Hipnótico HD',
      defaultOn: true,
      videoUrl: 'https://assets.mixkit.co/videos/229/229-720.mp4',
      thumbUrl: 'https://assets.mixkit.co/videos/229/229-thumb-360-0.jpg'
    },
    {
      id: 'sat-neon-fluid',
      name: 'Fluido Neon Rosa & Azul',
      tag: 'TikTok Aesthetic',
      defaultOn: true,
      videoUrl: 'https://assets.mixkit.co/videos/48870/48870-720.mp4',
      thumbUrl: 'https://assets.mixkit.co/videos/48870/48870-thumb-360-0.jpg'
    },
    {
      id: 'sat-fractal-3d',
      name: 'Espaço Fractal 3D Real',
      tag: 'Fatos & Mistérios',
      defaultOn: true,
      videoUrl: 'https://assets.mixkit.co/videos/30628/30628-720.mp4',
      thumbUrl: 'https://assets.mixkit.co/videos/30628/30628-thumb-360-0.jpg'
    },
    {
      id: 'sat-neon-tunnel',
      name: 'Túnel Circular Giratório',
      tag: 'Alta Retenção',
      defaultOn: true,
      videoUrl: 'https://assets.mixkit.co/videos/34082/34082-720.mp4',
      thumbUrl: 'https://assets.mixkit.co/videos/34082/34082-thumb-360-0.jpg'
    },
    {
      id: 'sat-neon-water',
      name: 'Explosão Neon na Água',
      tag: 'Cores Vibrantes',
      defaultOn: false,
      videoUrl: 'https://assets.mixkit.co/videos/47352/47352-720.mp4',
      thumbUrl: 'https://assets.mixkit.co/videos/47352/47352-thumb-360-0.jpg'
    },
    {
      id: 'sat-ink-explode',
      name: 'Explosão de Tinta na Água',
      tag: 'Slow Motion HD',
      defaultOn: false,
      videoUrl: 'https://assets.mixkit.co/videos/105/105-720.mp4',
      thumbUrl: 'https://assets.mixkit.co/videos/105/105-thumb-360-0.jpg'
    }
  ];

  function getAll() {
    return PRESETS;
  }

  function getDefaultIds() {
    return PRESETS.filter((p) => p.defaultOn).map((p) => p.id);
  }

  function getEnabled(enabledIds) {
    const allIds = new Set(PRESETS.map((p) => p.id));
    const list = Array.isArray(enabledIds) ? enabledIds.filter((id) => allIds.has(id)) : [];
    const activeSet = new Set(list.length > 0 ? list : (Array.isArray(enabledIds) && enabledIds.length === 0 ? [] : getDefaultIds()));
    return PRESETS.filter((p) => activeSet.has(p.id));
  }

  function getThumbnail(preset) {
    return preset.thumbUrl || '';
  }

  window.StudioPresetBGs = {
    getAll,
    getDefaultIds,
    getEnabled,
    getThumbnail
  };
})();
