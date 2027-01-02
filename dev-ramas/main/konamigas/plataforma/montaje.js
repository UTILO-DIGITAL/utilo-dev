/* T0386 · Generado por node herramientas/montar.js konamigas/plataforma --web desde clientes/konamigas/plataforma/config.json: no se edita a mano. Lo lee nucleo/acceso-supabase.js. */
window.NUCLEO_MONTAJE = {
 "negocio": "Konamigas",
 "nombreApp": "Konamigas",
 "zona": "Europe/Madrid",
 "perfiles": [
  "admin",
  "socio",
  "gestor",
  "arbitro",
  "staff",
  "capitana",
  "jugadora"
 ],
 "secciones": [
  {
   "id": "HOY",
   "modulo": "hoy",
   "titulo": "Hoy",
   "icono": "<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15.5\" rx=\"2\"/><path d=\"M3.5 9.5h17M8 3v4M16 3v4M9 14.5l2 2 4-4\"/>",
   "web": "konamigas/secciones/hoy.js",
   "version": "a6e7fd7154",
   "perfiles": [
    "socio",
    "gestor",
    "arbitro",
    "staff"
   ],
   "config": {},
   "api": [
    "hoy",
    "hoy_mis_datos",
    "hoy_disponibilidad",
    "hoy_perfil",
    "proteccion_aceptar"
   ],
   "perfil": true
  },
  {
   "id": "TAREAS",
   "modulo": "tablero",
   "titulo": "Tareas",
   "icono": "<rect x=\"4\" y=\"3.5\" width=\"16\" height=\"17\" rx=\"2\"/><path d=\"M8 8.5l1.5 1.5 2.5-2.5M8 14.5l1.5 1.5 2.5-2.5M14.5 9h2.5M14.5 15h2.5\"/>",
   "web": "konamigas/secciones/tablero.js",
   "version": "4c0921a4a9",
   "perfiles": [
    "socio",
    "gestor",
    "arbitro",
    "staff"
   ],
   "config": {},
   "api": [
    "tareas_crear",
    "tareas_editar",
    "tareas_mover",
    "tareas_eliminar",
    "tareas_recuperar",
    "tareas_en_menu"
   ],
   "servidor": [
    "titulo_tarea"
   ],
   "menuSi": "tareas_en_menu"
  },
  {
   "id": "MIAREA",
   "modulo": "miarea",
   "titulo": "Partidos",
   "icono": "<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15.5\" rx=\"2\"/><path d=\"M3.5 9.5h17M8 3v4M16 3v4\"/><circle cx=\"12\" cy=\"15\" r=\"2.6\"/>",
   "web": "konamigas/secciones/miarea.js",
   "version": "0b2cff75fa",
   "perfiles": [
    "capitana",
    "jugadora"
   ],
   "config": {},
   "api": [
    "mi_area",
    "asistencia_decir",
    "partido_pedir",
    "partido_pedir_retirar"
   ],
   "enPerfil": true,
   "soloSuRol": true,
   "perfil": true
  },
  {
   "id": "MIEQUIPO",
   "modulo": "miequipo",
   "titulo": "Mi equipo",
   "icono": "<circle cx=\"9\" cy=\"9\" r=\"3\"/><circle cx=\"16.5\" cy=\"10\" r=\"2.5\"/><path d=\"M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5M14.5 15c2.6-.4 4.8.9 5.6 3.5\"/>",
   "web": "konamigas/secciones/miequipo.js",
   "version": "ab0ae515c9",
   "perfiles": [
    "capitana",
    "jugadora"
   ],
   "config": {},
   "api": [
    "mi_area"
   ],
   "soloSuRol": true
  },
  {
   "id": "EQUIPOS",
   "modulo": "equipos",
   "titulo": "Equipos",
   "icono": "<circle cx=\"9\" cy=\"8\" r=\"3.2\"/><path d=\"M3 19.5c.6-3.3 3-5.2 6-5.2s5.4 1.9 6 5.2\"/><circle cx=\"17\" cy=\"9\" r=\"2.5\"/><path d=\"M16.5 14.3c2.4.1 4 1.7 4.5 4.6\"/>",
   "web": "konamigas/secciones/equipos.js",
   "version": "ab1116040b",
   "perfiles": [
    "socio",
    "gestor"
   ],
   "config": {},
   "api": [
    "ligas_cambiar_liga",
    "ligas_dias_no_pueden",
    "ligas_dia_no_pueden",
    "ligas_dia_no_pueden_quitar",
    "ligas_dia_no_pueden_opciones",
    "ligas_dia_no_pueden_mover",
    "ligas_deshacer_cambio",
    "ligas_meter_en_liga",
    "ligas_deshacer_entrada",
    "equipos_aviso",
    "equipos_aviso_deshacer",
    "equipos_casilla",
    "equipos_editar",
    "equipos_permiso_grupo",
    "equipos_jugadora",
    "equipos_dorsal",
    "equipos_cambiar",
    "equipos_cambiar_previo",
    "equipos_baja_jugadora",
    "equipos_baja_deshacer",
    "equipos_unir",
    "equipos_revision",
    "equipos_colocar",
    "equipos_ya_no_busca",
    "equipos_fotos_subidas",
    "equipos_foto",
    "cobros_apuntar",
    "cobros_anular",
    "cobros_de_mas",
    "cobros_senal_baja",
    "cobros_baja",
    "cobros_devolver",
    "cobros_confirmar_sin_senal",
    "cobros_mensaje",
    "cobros_enviar",
    "cobros_facturar",
    "cobros_descuento",
    "cobros_descuento_quitar",
    "historial_fila",
    "mi_area_de",
    "economia_papel"
   ],
   "servidor": [
    "factura"
   ],
   "cubos": [
    "fotos",
    "facturas"
   ]
  },
  {
   "id": "ECONOMIA",
   "modulo": "finanzas",
   "titulo": "Economía",
   "icono": "<path d=\"M17.5 6.2A7 7 0 1 0 17.5 17.8\"/><path d=\"M4.5 10.5h9M4.5 13.5h9\"/>",
   "web": "konamigas/secciones/finanzas.js",
   "version": "d9dade8e6f",
   "perfiles": [
    "socio"
   ],
   "config": {},
   "api": [
    "economia_apuntar",
    "economia_contraparte_nueva",
    "economia_borrar",
    "economia_recuperar",
    "economia_emitir",
    "economia_anular",
    "economia_rectificar",
    "economia_pasar",
    "economia_resolver_caja",
    "economia_pagar_staff",
    "economia_preparar_presupuesto",
    "economia_reparto",
    "economia_repartir",
    "economia_papel",
    "economia_gestoria",
    "economia_extracto_leer",
    "economia_extracto_apuntar",
    "economia_extracto_completar",
    "economia_extracto_deshacer",
    "economia_sin_factura",
    "economia_devolver",
    "economia_iva_no_recupero"
   ],
   "servidor": [
    "factura"
   ],
   "cubos": [
    "facturas"
   ]
  },
  {
   "id": "CAMISETAS",
   "modulo": "equipaciones",
   "titulo": "Camisetas",
   "icono": "<path d=\"M9 3.5L4 6l-1.5 4.5 3 1V20.5h13V11.5l3-1L20 6l-5-2.5c-.4 1.5-1.6 2.5-3 2.5s-2.6-1-3-2.5z\"/>",
   "web": "konamigas/secciones/equipaciones.js",
   "version": "bdf109ce44",
   "perfiles": [
    "socio",
    "arbitro",
    "gestor"
   ],
   "config": {},
   "api": [
    "camisetas_marcar",
    "camisetas_recuperar",
    "camisetas_reponer",
    "camisetas_talla",
    "camisetas_dar_libres",
    "camisetas_pedir",
    "camisetas_pedir_local",
    "camisetas_pedido",
    "camisetas_recibir",
    "camisetas_pedido_resto",
    "camisetas_recuento",
    "camisetas_sacar",
    "camisetas_competicion",
    "camisetas_quitar_cambio",
    "historial_fila"
   ],
   "cubos": [
    "disenos"
   ],
   "corto": "Camis"
  },
  {
   "id": "LIGAS",
   "modulo": "competicion",
   "titulo": "Ligas",
   "icono": "<path d=\"M8 4h8v5a4 4 0 0 1-8 0z\"/><path d=\"M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4\"/><path d=\"M12 13v4M9 20h6\"/>",
   "web": "konamigas/secciones/competicion.js",
   "version": "f9c31f1ee3",
   "perfiles": [
    "admin",
    "socio",
    "gestor",
    "arbitro",
    "staff"
   ],
   "config": {},
   "api": [
    "ligas_acta",
    "ligas_partido",
    "ligas_carta",
    "ligas_mover",
    "ligas_jornadas",
    "ligas_recuperar",
    "ligas_huecos_mover",
    "ligas_dias_recuperar",
    "ligas_sancion",
    "ligas_sancion_quitar",
    "ligas_sanciones_faltan",
    "ligas_sancion_cuentas",
    "ligas_sancion_pagar",
    "ligas_sancion_despagar",
    "ligas_fase_final",
    "ligas_fase_final_quitar",
    "ligas_premios_apuntar",
    "ligas_premio_cambiar",
    "ligas_premio_ganadora",
    "ligas_premio_entregar",
    "ligas_premio_quitar",
    "ligas_no_pueden_opciones",
    "ligas_no_pueden",
    "ligas_no_pueden_avisada",
    "ligas_no_pueden_pendientes",
    "ligas_nunca_pueden",
    "ligas_nunca_pueden_quitar",
    "ligas_partido_equipos",
    "ligas_peticion_contestar"
   ],
   "servidor": [
    "justificante"
   ],
   "titulos": {
    "gestor": "Partidos",
    "arbitro": "Partidos",
    "staff": "Partidos"
   }
  },
  {
   "id": "TEMPORADA",
   "modulo": "temporada",
   "titulo": "Temporada",
   "icono": "<circle cx=\"5.5\" cy=\"18\" r=\"2\"/><circle cx=\"18.5\" cy=\"6\" r=\"2\"/><path d=\"M7.5 18h7a3 3 0 0 0 0-6h-5a3 3 0 0 1 0-6h7\"/>",
   "web": "konamigas/secciones/temporada.js",
   "version": "c2df3a4026",
   "perfiles": [
    "socio"
   ],
   "config": {},
   "api": [
    "ligas_dias_no_pueden_liga",
    "ajustes_temporada_nueva",
    "ajustes_traer_temporada",
    "ajustes_temporada_quitar",
    "ajustes_arbitro_horario",
    "temporada_repartir",
    "temporada_calendario",
    "temporada_calendario_deshacer",
    "temporada_avisar",
    "temporada_avisar_abierta",
    "temporada_inscripciones",
    "temporada_reenviar_confirmacion",
    "temporada_traer_equipos",
    "temporada_horario",
    "temporada_franja",
    "temporada_campos_deshacer",
    "kopa_grupos",
    "kopa_calendario",
    "kopa_calendario_quitar",
    "kopa_mover_dia",
    "supercopa_ver",
    "supercopa_guardar",
    "supercopa_publicar"
   ]
  },
  {
   "id": "AJUSTES",
   "modulo": "configuracion",
   "titulo": "Ajustes",
   "icono": "<path d=\"M4 7h10M18 7h2M4 17h4M12 17h8\"/><circle cx=\"16\" cy=\"7\" r=\"2\"/><circle cx=\"10\" cy=\"17\" r=\"2\"/>",
   "web": "konamigas/secciones/configuracion.js",
   "version": "0087a25966",
   "perfiles": [
    "socio"
   ],
   "config": {},
   "api": [
    "ajustes_persona",
    "ajustes_baja",
    "ajustes_unir",
    "ajustes_arbitro_horario",
    "proteccion_certificado",
    "ajustes_precio_campo",
    "ajustes_cerrar_campo",
    "ajustes_partidos_cerrados",
    "ajustes_usos"
   ]
  },
  {
   "id": "LAWEB",
   "modulo": "laweb",
   "titulo": "La web",
   "icono": "<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M3.5 12h17M12 3.5c2.6 2.4 3.8 5.3 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.3-3.8-8.5s1.2-6.1 3.8-8.5z\"/>",
   "web": "konamigas/secciones/laweb.js",
   "version": "57f8c4569a",
   "perfiles": [
    "socio"
   ],
   "config": {},
   "api": [
    "mi_area_de"
   ]
  },
  {
   "id": "PEDIR",
   "modulo": "pedirutilo",
   "titulo": "Pedir a Utilo",
   "icono": "<path d=\"M4 5h16v11H9l-5 4z\"/><path d=\"M8 9h8M8 12h5\"/>",
   "web": "nucleo/secciones/pedir.js",
   "version": "80bc7fd669",
   "perfiles": [
    "socio"
   ],
   "config": {
    "SERVIDOR": "pedir_utilo",
    "AYUDA": "Cuéntanos qué necesitas con tus palabras. Lo revisamos y aquí verás qué hacemos y en qué punto está.",
    "PRIVACIDAD": "No escribas contraseñas ni datos personales de las jugadoras."
   },
   "api": [],
   "servidor": [
    "pedir_utilo"
   ],
   "enPerfil": true,
   "perfil": true
  },
  {
   "id": "GUIAS",
   "modulo": "guias",
   "titulo": "Cómo se hace",
   "icono": "<path d=\"M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z\"/><path d=\"M4 21h16M8 7h8M8 11h5\"/>",
   "web": "konamigas/secciones/guias.js",
   "version": "407368aa96",
   "perfiles": [],
   "config": {},
   "api": [],
   "enPerfil": true,
   "perfil": true
  }
 ],
 "menu": {
  "admin": [
   {
    "id": "HOY"
   },
   {
    "id": "TAREAS"
   },
   {
    "id": "EQUIPOS"
   },
   {
    "id": "ECONOMIA"
   },
   {
    "id": "LIGAS"
   },
   {
    "id": "CAMISETAS"
   },
   {
    "id": "TEMPORADA"
   },
   {
    "id": "AJUSTES"
   },
   {
    "id": "LAWEB"
   }
  ],
  "socio": [
   {
    "id": "HOY"
   },
   {
    "id": "TAREAS"
   },
   {
    "id": "EQUIPOS"
   },
   {
    "id": "ECONOMIA"
   },
   {
    "id": "LIGAS"
   },
   {
    "id": "CAMISETAS"
   },
   {
    "id": "TEMPORADA"
   },
   {
    "id": "AJUSTES"
   },
   {
    "id": "LAWEB"
   }
  ],
  "gestor": [
   {
    "id": "HOY"
   },
   {
    "id": "LIGAS"
   },
   {
    "id": "EQUIPOS"
   },
   {
    "id": "TAREAS"
   },
   {
    "id": "CAMISETAS"
   }
  ],
  "arbitro": [
   {
    "id": "HOY"
   },
   {
    "id": "LIGAS"
   },
   {
    "id": "CAMISETAS"
   },
   {
    "id": "TAREAS"
   }
  ],
  "staff": [
   {
    "id": "HOY"
   },
   {
    "id": "LIGAS"
   },
   {
    "id": "TAREAS"
   }
  ]
 },
 "entrar": [
  "google",
  "codigo"
 ],
 "supabase": {
  "prod": {
   "url": "https://kkeiitpfuxvosmiehftd.supabase.co",
   "clave": "sb_publishable_pP369PDRnSpjd8MjFEg0NA_qNcE0wys",
   "nombre": "konamigas"
  },
  "dev": {
   "url": "https://bizkhbuahaqmxmlrdios.supabase.co",
   "clave": "sb_publishable_-7pWx7lxVtCygyO-hYLhOA_IfA_xCLF",
   "nombre": "konamigas-dev"
  }
 },
 "uso": {
  "app": "konamigas",
  "prod": {
   "url": "https://vguojgqeoaaowktbagbm.supabase.co",
   "clave": "sb_publishable_It-DNlk9IELXRCEEjH3DOg_PaQ9r0J4"
  },
  "dev": {
   "url": "https://wpjcdszlkzxbmqkqyjsn.supabase.co",
   "clave": "sb_publishable_bKp5qCd6Gk5NaToFOz0Wig_dKxkLaKV"
  },
  "perfiles": [
   "admin",
   "socio",
   "gestor",
   "arbitro",
   "staff"
  ],
  "sinTexto": true
 },
 "directo": {
  "modelos": [
   "MODELOS",
   "DISENOS_PUBLICOS",
   "CAMISETAS_LISTA",
   "CAMISETAS_EQUIPOS",
   "CAMISETAS_STOCK",
   "CAMISETAS_PEDIDOS",
   "CAMISETAS_PROVEEDORES",
   "CAMISETAS_MODELOS",
   "CAMISETAS_COMPETICIONES",
   "CAMISETAS_AVISOS",
   "CAMISETAS_DISENOS"
  ],
  "colores": [
   "COLORES",
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "CAMISETAS_LISTA",
   "CAMISETAS_EQUIPOS",
   "CAMISETAS_STOCK",
   "CAMISETAS_AVISOS",
   "CAMISETAS_PARTIDO"
  ],
  "modelos_competicion": [
   "MODELOS_COMPETICION",
   "DISENOS_PUBLICOS",
   "CAMISETAS_EQUIPOS",
   "CAMISETAS_MODELOS",
   "CAMISETAS_COMPETICIONES",
   "CAMISETAS_AVISOS",
   "CAMISETAS_DISENOS"
  ],
  "catalogo": [
   "CATALOGO",
   "CAMISETAS_PROVEEDORES"
  ],
  "pedidos_lineas": [
   "PEDIDOS_LINEAS",
   "CAMISETAS_STOCK",
   "CAMISETAS_PEDIDOS",
   "CAMISETAS_PROVEEDORES",
   "CAMISETAS_MODELOS",
   "CAMISETAS_AVISOS"
  ],
  "temporadas": [
   "TEMPORADAS",
   "HISTORIAL_JUGADORAS",
   "PERSONAS_AJUSTES",
   "ECONOMIA_EQUIPOS",
   "ECONOMIA_COMPETICIONES",
   "ECONOMIA_PRESUPUESTO",
   "ECONOMIA_PRESUPUESTO_AVISOS",
   "ECONOMIA_RENTABILIDAD",
   "STAFF_RESUMEN",
   "STAFF_GANADO",
   "TEMPORADA_NIVELES",
   "TEMPORADA_ESPERAN",
   "TEMPORADA_AVISOS",
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "EQUIPOS_AVISOS",
   "POR_REVISAR"
  ],
  "formatos": "FORMATOS",
  "competiciones": [
   "COMPETICIONES",
   "CLASIFICACION",
   "LIGAS_RESUMEN",
   "GOLEADORAS",
   "DISENOS_PUBLICOS",
   "HISTORIAL_JUGADORAS",
   "EQUIPOS_DETALLE",
   "PARTIDOS_PUBLICOS",
   "GOLES_PUBLICOS",
   "PERSONAS_AJUSTES",
   "ECONOMIA_EQUIPOS",
   "ECONOMIA_AVANCE",
   "ECONOMIA_COMPETICIONES",
   "ECONOMIA_PRESUPUESTO",
   "ECONOMIA_PRESUPUESTO_AVISOS",
   "ECONOMIA_RENTABILIDAD",
   "STAFF_RESUMEN",
   "STAFF_GANADO",
   "TEMPORADA_NIVELES",
   "TEMPORADA_ESPERAN",
   "TEMPORADA_AVISOS",
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "EQUIPOS_AVISOS",
   "BUSCAN_EQUIPO",
   "POR_REVISAR",
   "FOTOS_SIN_VINCULAR",
   "COBROS_EQUIPOS",
   "COBROS_PENDIENTES",
   "COBROS_LISTA",
   "COBROS_DESCUENTOS",
   "CAMISETAS_LISTA",
   "CAMISETAS_EQUIPOS",
   "CAMISETAS_MODELOS",
   "CAMISETAS_COMPETICIONES",
   "CAMISETAS_AVISOS",
   "KOPA_CONJUNTA",
   "PREMIOS_DETALLE",
   "ECONOMIA_PREMIOS",
   "CAMISETAS_DISENOS"
  ],
  "competiciones_origen": [
   "COMPETICIONES_ORIGEN",
   "DISENOS_PUBLICOS",
   "ECONOMIA_RENTABILIDAD",
   "CAMISETAS_DISENOS"
  ],
  "ligas": [
   "LIGAS",
   "CLASIFICACION",
   "LIGAS_RESUMEN",
   "GOLEADORAS",
   "HISTORIAL_JUGADORAS",
   "LIGAS_GESTIONADAS",
   "EQUIPOS_DETALLE",
   "PARTIDOS_PUBLICOS",
   "GOLES_PUBLICOS",
   "PERSONAS_AJUSTES",
   "ECONOMIA_AVANCE",
   "ECONOMIA_COMPETICIONES",
   "ECONOMIA_PRESUPUESTO",
   "ECONOMIA_PRESUPUESTO_AVISOS",
   "ECONOMIA_RENTABILIDAD",
   "STAFF_RESUMEN",
   "STAFF_GANADO",
   "TEMPORADA_NIVELES",
   "TEMPORADA_CALENDARIOS_ANTERIORES",
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "EQUIPOS_AVISOS",
   "COBROS_EQUIPOS",
   "COBROS_PENDIENTES",
   "CAMISETAS_LISTA",
   "CAMISETAS_EQUIPOS",
   "CAMISETAS_MODELOS",
   "CAMISETAS_AVISOS",
   "KOPA_CONJUNTA",
   "PREMIOS_DETALLE"
  ],
  "instalaciones": "INSTALACIONES",
  "campos": [
   "CAMPOS",
   "ECONOMIA_PRESUPUESTO",
   "ECONOMIA_PRESUPUESTO_AVISOS",
   "CAMISETAS_EQUIPOS",
   "CAMISETAS_AVISOS",
   "CAMISETAS_PARTIDO"
  ],
  "campos_temporada": [
   "CAMPOS_TEMPORADA",
   "ECONOMIA_PRESUPUESTO",
   "ECONOMIA_PRESUPUESTO_AVISOS",
   "ECONOMIA_RENTABILIDAD"
  ],
  "campos_precios": [
   "CAMPOS_PRECIOS",
   "ECONOMIA_PRESUPUESTO",
   "ECONOMIA_PRESUPUESTO_AVISOS",
   "ECONOMIA_RENTABILIDAD"
  ],
  "disponibilidad_campos": "DISPONIBILIDAD_CAMPOS",
  "calendario": "CALENDARIO",
  "huecos": [
   "HUECOS",
   "ECONOMIA_RENTABILIDAD"
  ],
  "dias_competicion": "DIAS_COMPETICION",
  "partidos": [
   "PARTIDOS",
   "NOMBRES_JUGADORAS",
   "CONTACTOS_CAPITANAS",
   "CLASIFICACION",
   "LIGAS_RESUMEN",
   "GOLEADORAS",
   "HISTORIAL_JUGADORAS",
   "PARTIDOS_DETALLE",
   "JORNADAS",
   "EQUIPOS_DETALLE",
   "PARTIDOS_PUBLICOS",
   "GOLES_PUBLICOS",
   "PERSONAS_AJUSTES",
   "ECONOMIA_AVANCE",
   "ECONOMIA_COMPETICIONES",
   "ECONOMIA_PRESUPUESTO",
   "ECONOMIA_PRESUPUESTO_AVISOS",
   "ECONOMIA_RENTABILIDAD",
   "STAFF_RESUMEN",
   "STAFF_GANADO",
   "TEMPORADA_NIVELES",
   "TEMPORADA_CALENDARIOS_ANTERIORES",
   "CAMISETAS_EQUIPOS",
   "CAMISETAS_MODELOS",
   "CAMISETAS_AVISOS",
   "CAMISETAS_PARTIDO",
   "KOPA_CONJUNTA",
   "PREMIOS_DETALLE"
  ],
  "goles": [
   "GOLES",
   "GOLEADORAS",
   "HISTORIAL_JUGADORAS",
   "GOLES_PUBLICOS",
   "PREMIOS_DETALLE"
  ],
  "sanciones": [
   "SANCIONES",
   "PARTIDOS_DETALLE",
   "EQUIPOS_DETALLE",
   "ECONOMIA_PRESUPUESTO",
   "ECONOMIA_PRESUPUESTO_AVISOS",
   "ECONOMIA_RENTABILIDAD",
   "STAFF_RESUMEN",
   "STAFF_GANADO",
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "COBROS_PENDIENTES"
  ],
  "staff": [
   "STAFF",
   "STAFF_NOMBRES",
   "PARTIDOS_PUBLICOS",
   "PERSONAS_AJUSTES",
   "ECONOMIA_SALDOS",
   "ECONOMIA_PENDIENTE",
   "ECONOMIA_PRESUPUESTO",
   "ECONOMIA_PRESUPUESTO_AVISOS",
   "ECONOMIA_RENTABILIDAD",
   "STAFF_CAJA",
   "STAFF_RESUMEN",
   "STAFF_GANADO",
   "STAFF_PAGOS",
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "PERSONAS_TAREAS",
   "TAREAS_ESPERAS",
   "COBROS_EQUIPOS",
   "CAMISETAS_EQUIPOS",
   "CAMISETAS_AVISOS",
   "CAMISETAS_PARTIDO"
  ],
  "disponibilidad_staff": "DISPONIBILIDAD_STAFF",
  "config": [
   "CONFIG",
   "CLASIFICACION",
   "PERSONAS_AJUSTES",
   "ECONOMIA_RESULTADO",
   "ECONOMIA_PENDIENTE",
   "ECONOMIA_COMPETICIONES",
   "ECONOMIA_PRESUPUESTO",
   "ECONOMIA_PRESUPUESTO_AVISOS",
   "ECONOMIA_IVA",
   "ECONOMIA_RENTABILIDAD",
   "STAFF_RESUMEN",
   "STAFF_PAGOS",
   "TEMPORADA_NIVELES",
   "TEMPORADA_ESPERAN",
   "TEMPORADA_AVISOS",
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "EQUIPOS_AVISOS",
   "COBROS_EQUIPOS",
   "COBROS_PENDIENTES",
   "KOPA_CONJUNTA",
   "PREMIOS_DETALLE",
   "ECONOMIA_PREMIOS"
  ],
  "movimientos": [
   "MOVIMIENTOS",
   "PERSONAS_AJUSTES",
   "ECONOMIA_SALDOS",
   "ECONOMIA_RESULTADO",
   "ECONOMIA_PENDIENTE",
   "ECONOMIA_SIN_CATEGORIA",
   "ECONOMIA_COMPETICIONES",
   "ECONOMIA_PRESUPUESTO",
   "ECONOMIA_PRESUPUESTO_AVISOS",
   "ECONOMIA_IVA",
   "ECONOMIA_RENTABILIDAD",
   "STAFF_CAJA",
   "STAFF_RESUMEN",
   "STAFF_PAGOS",
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "EQUIPOS_AVISOS",
   "COBROS_EQUIPOS",
   "COBROS_PENDIENTES",
   "COBROS_LISTA",
   "ECONOMIA_PREMIOS",
   "CATEGORIAS_USO"
  ],
  "categorias": [
   "CATEGORIAS",
   "ECONOMIA_RESULTADO",
   "ECONOMIA_PENDIENTE",
   "ECONOMIA_SIN_CATEGORIA",
   "ECONOMIA_COMPETICIONES",
   "ECONOMIA_PRESUPUESTO",
   "ECONOMIA_PRESUPUESTO_AVISOS",
   "ECONOMIA_IVA",
   "ECONOMIA_RENTABILIDAD",
   "STAFF_RESUMEN",
   "STAFF_PAGOS",
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "EQUIPOS_AVISOS",
   "COBROS_EQUIPOS",
   "COBROS_PENDIENTES",
   "ECONOMIA_PREMIOS"
  ],
  "cuentas": [
   "CUENTAS",
   "PERSONAS_AJUSTES",
   "ECONOMIA_SALDOS",
   "STAFF_CAJA",
   "COBROS_LISTA"
  ],
  "contrapartes": [
   "CONTRAPARTES",
   "ECONOMIA_PENDIENTE",
   "ECONOMIA_SIN_CATEGORIA",
   "STAFF_RESUMEN",
   "STAFF_PAGOS",
   "CAMISETAS_PEDIDOS",
   "CAMISETAS_PROVEEDORES",
   "CAMISETAS_MODELOS",
   "CAMISETAS_AVISOS"
  ],
  "facturas": [
   "FACTURAS",
   "ECONOMIA_PENDIENTE",
   "COBROS_EQUIPOS",
   "COBROS_LISTA",
   "CAMISETAS_PEDIDOS",
   "CAMISETAS_PROVEEDORES",
   "CAMISETAS_AVISOS"
  ],
  "presupuestos": [
   "PRESUPUESTOS",
   "ECONOMIA_RESULTADO",
   "ECONOMIA_COMPETICIONES",
   "ECONOMIA_PRESUPUESTO",
   "ECONOMIA_PRESUPUESTO_AVISOS",
   "ECONOMIA_PREMIOS"
  ],
  "tarifas": [
   "TARIFAS",
   "PERSONAS_AJUSTES",
   "ECONOMIA_PRESUPUESTO",
   "ECONOMIA_PRESUPUESTO_AVISOS",
   "ECONOMIA_RENTABILIDAD",
   "STAFF_RESUMEN",
   "STAFF_GANADO",
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "EQUIPOS_AVISOS",
   "COBROS_EQUIPOS",
   "COBROS_PENDIENTES",
   "COBROS_DESCUENTOS",
   "CAMISETAS_LISTA",
   "CAMISETAS_EQUIPOS",
   "CAMISETAS_COMPETICIONES",
   "CAMISETAS_AVISOS"
  ],
  "iva_trimestres": [
   "IVA_TRIMESTRES",
   "ECONOMIA_IVA"
  ],
  "extracto_banco": "EXTRACTO_BANCO",
  "tareas_equipo": [
   "TAREAS_EQUIPO",
   "TAREAS_ESPERAS"
  ],
  "epicas_equipo": "EPICAS_EQUIPO",
  "historial_tareas": "HISTORIAL_TAREAS",
  "inscripciones_equipos": [
   "INSCRIPCIONES_EQUIPOS",
   "EQUIPOS_INSCRITOS",
   "PLANTILLAS",
   "NOMBRES_JUGADORAS",
   "CONTACTOS_CAPITANAS",
   "CLASIFICACION",
   "HISTORIAL_JUGADORAS",
   "EQUIPOS_DETALLE",
   "ECONOMIA_EQUIPOS",
   "ECONOMIA_PENDIENTE",
   "ECONOMIA_AVANCE",
   "ECONOMIA_COMPETICIONES",
   "ECONOMIA_PRESUPUESTO",
   "ECONOMIA_PRESUPUESTO_AVISOS",
   "ECONOMIA_RENTABILIDAD",
   "TEMPORADA_NIVELES",
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "EQUIPOS_AVISOS",
   "BUSCAN_EQUIPO",
   "POR_REVISAR",
   "FOTOS_SIN_VINCULAR",
   "COBROS_EQUIPOS",
   "COBROS_PENDIENTES",
   "COBROS_LISTA",
   "COBROS_DESCUENTOS",
   "CAMISETAS_LISTA",
   "CAMISETAS_EQUIPOS",
   "CAMISETAS_MODELOS",
   "CAMISETAS_COMPETICIONES",
   "CAMISETAS_AVISOS",
   "CAMISETAS_PARTIDO",
   "KOPA_CONJUNTA",
   "PREMIOS_DETALLE"
  ],
  "fotos": [
   "FOTOS",
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "FOTOS_SIN_VINCULAR"
  ],
  "inscripciones_jugadoras": [
   "PLANTILLAS",
   "NOMBRES_JUGADORAS",
   "CONTACTOS_CAPITANAS",
   "GOLEADORAS",
   "HISTORIAL_JUGADORAS",
   "PARTIDOS_DETALLE",
   "EQUIPOS_DETALLE",
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "EQUIPOS_AVISOS",
   "FOTOS_SIN_VINCULAR",
   "COBROS_EQUIPOS",
   "COBROS_PENDIENTES",
   "CAMISETAS_LISTA",
   "CAMISETAS_EQUIPOS",
   "CAMISETAS_MODELOS",
   "CAMISETAS_COMPETICIONES",
   "CAMISETAS_AVISOS",
   "CAMISETAS_PARTIDO",
   "PREMIOS_DETALLE"
  ],
  "jugadoras": [
   "NOMBRES_JUGADORAS",
   "CONTACTOS_CAPITANAS",
   "HISTORIAL_JUGADORAS",
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "EQUIPOS_AVISOS",
   "BUSCAN_EQUIPO",
   "POR_REVISAR",
   "FOTOS_SIN_VINCULAR",
   "COBROS_EQUIPOS",
   "COBROS_PENDIENTES",
   "CAMISETAS_LISTA",
   "CAMISETAS_EQUIPOS",
   "CAMISETAS_AVISOS",
   "CAMISETAS_PARTIDO",
   "PREMIOS_DETALLE"
  ],
  "proteccion_menores": [
   "PERSONAS_AJUSTES"
  ],
  "staff_partida": [
   "PERSONAS_AJUSTES",
   "ECONOMIA_PRESUPUESTO",
   "ECONOMIA_PRESUPUESTO_AVISOS",
   "ECONOMIA_RENTABILIDAD",
   "STAFF_RESUMEN",
   "STAFF_GANADO"
  ],
  "equipos": [
   "ECONOMIA_EQUIPOS",
   "POR_REVISAR"
  ],
  "gestoria_envios": [
   "ECONOMIA_IVA"
  ],
  "staff_no_puede": [
   "STAFF_AUSENCIAS"
  ],
  "avisos_revisados": [
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "EQUIPOS_AVISOS"
  ],
  "camisetas": [
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "EQUIPOS_AVISOS",
   "COBROS_EQUIPOS",
   "COBROS_PENDIENTES",
   "CAMISETAS_LISTA",
   "CAMISETAS_EQUIPOS",
   "CAMISETAS_STOCK",
   "CAMISETAS_PEDIDOS",
   "CAMISETAS_PROVEEDORES",
   "CAMISETAS_MODELOS",
   "CAMISETAS_COMPETICIONES",
   "CAMISETAS_AVISOS",
   "CAMISETAS_PARTIDO"
  ],
  "cobros": [
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "EQUIPOS_AVISOS",
   "COBROS_EQUIPOS",
   "COBROS_PENDIENTES",
   "COBROS_LISTA"
  ],
  "descuentos": [
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "EQUIPOS_AVISOS",
   "COBROS_EQUIPOS",
   "COBROS_PENDIENTES",
   "COBROS_DESCUENTOS"
  ],
  "packs": [
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "EQUIPOS_AVISOS",
   "CAMISETAS_EQUIPOS",
   "CAMISETAS_COMPETICIONES",
   "CAMISETAS_AVISOS"
  ],
  "sin_equipo": [
   "EQUIPOS_LISTA",
   "LIGAS_RESUMEN_EQUIPOS",
   "JUGADORAS_LISTA",
   "EQUIPOS_AVISOS",
   "BUSCAN_EQUIPO"
  ],
  "revisiones": [
   "POR_REVISAR"
  ],
  "dependencias_tareas": [
   "TAREAS_ESPERAS"
  ],
  "pedidos": [
   "CAMISETAS_LISTA",
   "CAMISETAS_EQUIPOS",
   "CAMISETAS_STOCK",
   "CAMISETAS_PEDIDOS",
   "CAMISETAS_PROVEEDORES",
   "CAMISETAS_MODELOS",
   "CAMISETAS_AVISOS"
  ],
  "ajustes_stock": [
   "CAMISETAS_STOCK",
   "CAMISETAS_MODELOS",
   "CAMISETAS_AVISOS"
  ],
  "premios": [
   "PREMIOS_DETALLE",
   "ECONOMIA_PREMIOS"
  ]
 },
 "directoPerfiles": [
  "admin",
  "socio",
  "gestor",
  "arbitro",
  "staff"
 ],
 "alSalir": {
  "copias": [
   "kn_yo",
   "konamigas-miarea:*",
   "konamigas_hoy_*",
   "lig_*_nombres",
   "lig_*_staff_*",
   "cam5_*_nombres"
  ],
  "todo": [
   "kn_mi_temporada",
   "ins_borrador_*",
   "ins_rellenar",
   "ins_interes",
   "ins_sesion_*"
  ]
 },
 "esquema": {
  "zona": "Europe/Madrid",
  "tablas": {
   "MODELOS": {
    "db": "modelos",
    "clave": "ID",
    "prefijo": "MOD",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "PRENDA",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "ID_PROVEEDOR",
      "tipo": "ref",
      "ref": "CONTRAPARTES"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     },
     {
      "nombre": "DISENO_URL",
      "tipo": "texto"
     },
     {
      "nombre": "PEDIDO_MINIMO",
      "tipo": "numero"
     },
     {
      "nombre": "DIAS_ENTREGA",
      "tipo": "numero"
     },
     {
      "nombre": "DISENO",
      "tipo": "texto"
     }
    ],
    "restricciones": {
     "modelos_pkey": [
      "ID"
     ],
     "modelos_id_formato": [
      "ID"
     ],
     "modelos_id_proveedor_fkey": [
      "ID_PROVEEDOR"
     ],
     "modelos_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "COLORES": {
    "db": "colores",
    "clave": "ID",
    "prefijo": "COL",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "CODIGO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "COLOR_HEX",
      "tipo": "texto"
     },
     {
      "nombre": "ESTAMPADO",
      "tipo": "texto"
     },
     {
      "nombre": "IMAGEN_URL",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "colores_pkey": [
      "ID"
     ],
     "colores_id_formato": [
      "ID"
     ],
     "colores_codigo_key": [
      "CODIGO"
     ]
    }
   },
   "MODELOS_COMPETICION": {
    "db": "modelos_competicion",
    "clave": "ID",
    "prefijo": "MCO",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "COMPETICIONES"
     },
     {
      "nombre": "ID_MODELO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "MODELOS"
     },
     {
      "nombre": "CAMISETAS_INCLUIDAS",
      "tipo": "numero",
      "obligatoria": true
     },
     {
      "nombre": "DESDE",
      "tipo": "fecha"
     },
     {
      "nombre": "ID_MODELO_ANTES",
      "tipo": "ref",
      "ref": "MODELOS"
     },
     {
      "nombre": "ID_MODELO_SIGUIENTE",
      "tipo": "ref",
      "ref": "MODELOS"
     },
     {
      "nombre": "DESDE_SIGUIENTE",
      "tipo": "fecha"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "modelos_competicion_pkey": [
      "ID"
     ],
     "modelos_competicion_id_formato": [
      "ID"
     ],
     "modelos_competicion_id_competicion_fkey": [
      "ID_COMPETICION"
     ],
     "modelos_competicion_id_modelo_fkey": [
      "ID_MODELO"
     ],
     "modelos_competicion_id_modelo_antes_fkey": [
      "ID_MODELO_ANTES"
     ],
     "modelos_competicion_id_modelo_siguiente_fkey": [
      "ID_MODELO_SIGUIENTE"
     ],
     "modelos_competicion_id_competicion_id_modelo_key": [
      "ID_COMPETICION",
      "ID_MODELO"
     ]
    }
   },
   "CATALOGO": {
    "db": "catalogo",
    "clave": "ID",
    "prefijo": "CAT",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_PROVEEDOR",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "CONTRAPARTES"
     },
     {
      "nombre": "ID_MODELO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "MODELOS"
     },
     {
      "nombre": "ID_COLOR",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "COLORES"
     },
     {
      "nombre": "CODIGO",
      "tipo": "texto"
     },
     {
      "nombre": "PRECIO",
      "tipo": "importe"
     },
     {
      "nombre": "ACTIVO",
      "tipo": "booleano"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "catalogo_pkey": [
      "ID"
     ],
     "catalogo_id_formato": [
      "ID"
     ],
     "catalogo_id_proveedor_fkey": [
      "ID_PROVEEDOR"
     ],
     "catalogo_id_modelo_fkey": [
      "ID_MODELO"
     ],
     "catalogo_id_color_fkey": [
      "ID_COLOR"
     ],
     "catalogo_id_proveedor_id_modelo_id_color_key": [
      "ID_PROVEEDOR",
      "ID_MODELO",
      "ID_COLOR"
     ]
    }
   },
   "PEDIDOS_LINEAS": {
    "db": "pedidos_lineas",
    "clave": "ID",
    "prefijo": "PLI",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_PEDIDO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "PEDIDOS"
     },
     {
      "nombre": "ID_COLOR",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "COLORES"
     },
     {
      "nombre": "DORSAL",
      "tipo": "texto"
     },
     {
      "nombre": "TALLA",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "XS",
       "S",
       "M",
       "L",
       "XL",
       "XXL"
      ]
     },
     {
      "nombre": "CANTIDAD",
      "tipo": "numero",
      "obligatoria": true
     },
     {
      "nombre": "PRECIO_UNIDAD",
      "tipo": "importe"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     },
     {
      "nombre": "RECIBIDAS",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "pedidos_lineas_pkey": [
      "ID"
     ],
     "pedidos_lineas_id_formato": [
      "ID"
     ],
     "pedidos_lineas_id_pedido_fkey": [
      "ID_PEDIDO"
     ],
     "pedidos_lineas_id_color_fkey": [
      "ID_COLOR"
     ],
     "pedidos_lineas_talla_valores": [
      "TALLA"
     ],
     "pedidos_lineas_id_pedido_id_color_dorsal_talla_key": [
      "ID_PEDIDO",
      "ID_COLOR",
      "DORSAL",
      "TALLA"
     ]
    }
   },
   "TEMPORADAS": {
    "db": "temporadas",
    "clave": "ID",
    "prefijo": "TEM-",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "FECHA_INICIO",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "FECHA_FIN",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "temporadas_pkey": [
      "ID"
     ],
     "temporadas_id_formato": [
      "ID"
     ],
     "temporadas_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "FORMATOS": {
    "db": "formatos",
    "clave": "ID",
    "prefijo": "FOR",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "DESCRIPCION",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "formatos_pkey": [
      "ID"
     ],
     "formatos_id_formato": [
      "ID"
     ],
     "formatos_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "COMPETICIONES": {
    "db": "competiciones",
    "clave": "ID",
    "prefijo": "COM",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "TEMPORADAS"
     },
     {
      "nombre": "ID_FORMATO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "FORMATOS"
     },
     {
      "nombre": "TIPO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Liga",
       "Copa",
       "Supercopa",
       "Kopa di Mondo",
       "Torneo"
      ]
     },
     {
      "nombre": "INCLUIDA",
      "tipo": "booleano"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "NOMBRE_COMERCIAL",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA_INICIO",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "FECHA_FIN",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "LINK_XPORTY",
      "tipo": "texto"
     },
     {
      "nombre": "DESCRIPCION",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     },
     {
      "nombre": "PARTIDOS_EQUIPO",
      "tipo": "numero"
     },
     {
      "nombre": "SENAL",
      "tipo": "importe"
     },
     {
      "nombre": "DESCANSO_CADA",
      "tipo": "numero"
     },
     {
      "nombre": "INSCRIPCION_DESDE",
      "tipo": "fecha"
     },
     {
      "nombre": "GRUPO_EQUIPOS",
      "tipo": "numero"
     },
     {
      "nombre": "GRUPO_PASAN",
      "tipo": "numero"
     },
     {
      "nombre": "MEJORES_SIGUIENTES",
      "tipo": "numero"
     },
     {
      "nombre": "CONSOLACION",
      "tipo": "booleano"
     },
     {
      "nombre": "TERCER_PUESTO",
      "tipo": "booleano"
     },
     {
      "nombre": "MINUTOS_PARTIDO",
      "tipo": "numero"
     },
     {
      "nombre": "DESCANSO_MINUTOS",
      "tipo": "numero"
     },
     {
      "nombre": "EMPATE_ELIMINATORIA",
      "tipo": "lista",
      "valores": [
       "Penaltis",
       "Mejor clasificada"
      ]
     },
     {
      "nombre": "CATEGORIAS",
      "tipo": "numero"
     },
     {
      "nombre": "DIAS_PAGO_FINAL",
      "tipo": "numero"
     },
     {
      "nombre": "OCULTA_WEB",
      "tipo": "booleano"
     },
     {
      "nombre": "SIN_CARTA",
      "tipo": "booleano"
     }
    ],
    "restricciones": {
     "competiciones_pkey": [
      "ID"
     ],
     "competiciones_id_formato": [
      "ID"
     ],
     "competiciones_id_temporada_fkey": [
      "ID_TEMPORADA"
     ],
     "competiciones_id_formato_fkey": [
      "ID_FORMATO"
     ],
     "competiciones_tipo_valores": [
      "TIPO"
     ],
     "competiciones_empate_eliminatoria_valores": [
      "EMPATE_ELIMINATORIA"
     ],
     "competiciones_id_temporada_nombre_key": [
      "ID_TEMPORADA",
      "NOMBRE"
     ]
    }
   },
   "COMPETICIONES_ORIGEN": {
    "db": "competiciones_origen",
    "clave": "ID",
    "prefijo": "COR",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "COMPETICIONES"
     },
     {
      "nombre": "ID_COMPETICION_ORIGEN",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "COMPETICIONES"
     },
     {
      "nombre": "CRITERIO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Todos",
       "Campeones",
       "No campeones",
       "Manual"
      ]
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "competiciones_origen_pkey": [
      "ID"
     ],
     "competiciones_origen_id_formato": [
      "ID"
     ],
     "competiciones_origen_id_competicion_fkey": [
      "ID_COMPETICION"
     ],
     "competiciones_origen_id_competicion_origen_fkey": [
      "ID_COMPETICION_ORIGEN"
     ],
     "competiciones_origen_criterio_valores": [
      "CRITERIO"
     ],
     "competiciones_origen_id_competicion_id_competicion_origen_key": [
      "ID_COMPETICION",
      "ID_COMPETICION_ORIGEN"
     ]
    }
   },
   "LIGAS": {
    "db": "ligas",
    "clave": "ID",
    "prefijo": "LIG",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "COMPETICIONES"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "DIA_SEMANA",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Lunes",
       "Martes",
       "Miércoles",
       "Jueves",
       "Viernes",
       "Sábado",
       "Domingo"
      ]
     },
     {
      "nombre": "NIVEL",
      "tipo": "lista",
      "valores": [
       "1",
       "2",
       "3",
       "4",
       "5"
      ]
     },
     {
      "nombre": "FECHA_INICIO",
      "tipo": "fecha"
     },
     {
      "nombre": "NUM_JORNADAS",
      "tipo": "numero"
     },
     {
      "nombre": "ID_GESTOR",
      "tipo": "ref",
      "ref": "STAFF"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     },
     {
      "nombre": "MINUTOS_PARTIDO",
      "tipo": "numero",
      "obligatoria": true
     },
     {
      "nombre": "FECHA_CIERRE",
      "tipo": "fecha"
     },
     {
      "nombre": "APERTURA_COLORES",
      "tipo": "fecha_hora"
     },
     {
      "nombre": "ELIMINATORIA",
      "tipo": "booleano"
     },
     {
      "nombre": "CATEGORIA",
      "tipo": "texto"
     },
     {
      "nombre": "PARTIDOS_SIN_EQUIPOS",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "ligas_pkey": [
      "ID"
     ],
     "ligas_id_formato": [
      "ID"
     ],
     "ligas_id_competicion_fkey": [
      "ID_COMPETICION"
     ],
     "ligas_dia_semana_valores": [
      "DIA_SEMANA"
     ],
     "ligas_nivel_valores": [
      "NIVEL"
     ],
     "ligas_id_gestor_fkey": [
      "ID_GESTOR"
     ],
     "ligas_id_competicion_nombre_key": [
      "ID_COMPETICION",
      "NOMBRE"
     ]
    }
   },
   "INSTALACIONES": {
    "db": "instalaciones",
    "clave": "ID",
    "prefijo": "INS",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "ENTIDAD",
      "tipo": "texto"
     },
     {
      "nombre": "DIRECCION",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "UBICACION_URL",
      "tipo": "texto"
     },
     {
      "nombre": "CONTACTO_NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "CONTACTO_TELEFONO",
      "tipo": "texto"
     },
     {
      "nombre": "CONTACTO_EMAIL",
      "tipo": "texto"
     },
     {
      "nombre": "MATERIAL",
      "tipo": "texto"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     },
     {
      "nombre": "NOMBRE_CORTO",
      "tipo": "texto"
     }
    ],
    "restricciones": {
     "instalaciones_pkey": [
      "ID"
     ],
     "instalaciones_id_formato": [
      "ID"
     ],
     "instalaciones_nombre_key": [
      "NOMBRE"
     ],
     "instalaciones_nombre_corto_key": [
      "NOMBRE_CORTO"
     ]
    }
   },
   "CAMPOS": {
    "db": "campos",
    "clave": "ID",
    "prefijo": "CAM",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_INSTALACION",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "INSTALACIONES"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "ABREVIACION",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "TIPO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "F7",
       "F11",
       "Sala"
      ]
     },
     {
      "nombre": "SUPERFICIE",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Césped artificial",
       "Césped natural",
       "Cemento",
       "Parquet",
       "Tierra",
       "Otro"
      ]
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "campos_pkey": [
      "ID"
     ],
     "campos_id_formato": [
      "ID"
     ],
     "campos_id_instalacion_fkey": [
      "ID_INSTALACION"
     ],
     "campos_tipo_valores": [
      "TIPO"
     ],
     "campos_superficie_valores": [
      "SUPERFICIE"
     ],
     "campos_abreviacion_key": [
      "ABREVIACION"
     ],
     "campos_id_instalacion_nombre_key": [
      "ID_INSTALACION",
      "NOMBRE"
     ]
    }
   },
   "CAMPOS_TEMPORADA": {
    "db": "campos_temporada",
    "clave": "ID",
    "prefijo": "CTP",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "TEMPORADAS"
     },
     {
      "nombre": "ID_CAMPO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "CAMPOS"
     },
     {
      "nombre": "ESTADO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Candidato",
       "Negociando",
       "Contratado",
       "Descartado"
      ]
     },
     {
      "nombre": "PRECIO_HORA",
      "tipo": "importe"
     },
     {
      "nombre": "TIPO_IVA",
      "tipo": "lista",
      "valores": [
       "21%",
       "10%",
       "4%",
       "0%"
      ]
     },
     {
      "nombre": "CONDICIONES",
      "tipo": "texto"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "campos_temporada_pkey": [
      "ID"
     ],
     "campos_temporada_id_formato": [
      "ID"
     ],
     "campos_temporada_id_temporada_fkey": [
      "ID_TEMPORADA"
     ],
     "campos_temporada_id_campo_fkey": [
      "ID_CAMPO"
     ],
     "campos_temporada_estado_valores": [
      "ESTADO"
     ],
     "campos_temporada_tipo_iva_valores": [
      "TIPO_IVA"
     ],
     "campos_temporada_id_temporada_id_campo_key": [
      "ID_TEMPORADA",
      "ID_CAMPO"
     ]
    }
   },
   "CAMPOS_PRECIOS": {
    "db": "campos_precios",
    "clave": "ID",
    "prefijo": "CPR",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_CAMPO_TEMPORADA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "CAMPOS_TEMPORADA"
     },
     {
      "nombre": "FECHA_DESDE",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "PRECIO_HORA",
      "tipo": "importe",
      "obligatoria": true
     },
     {
      "nombre": "TIPO_IVA",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "21%",
       "10%",
       "4%",
       "0%"
      ]
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "campos_precios_pkey": [
      "ID"
     ],
     "campos_precios_id_formato": [
      "ID"
     ],
     "campos_precios_id_campo_temporada_fkey": [
      "ID_CAMPO_TEMPORADA"
     ],
     "campos_precios_tipo_iva_valores": [
      "TIPO_IVA"
     ],
     "campos_precios_id_campo_temporada_fecha_desde_key": [
      "ID_CAMPO_TEMPORADA",
      "FECHA_DESDE"
     ]
    }
   },
   "DISPONIBILIDAD_CAMPOS": {
    "db": "disponibilidad_campos",
    "clave": "ID",
    "prefijo": "DCA",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_CAMPO_TEMPORADA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "CAMPOS_TEMPORADA"
     },
     {
      "nombre": "DIA_SEMANA",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Lunes",
       "Martes",
       "Miércoles",
       "Jueves",
       "Viernes",
       "Sábado",
       "Domingo"
      ]
     },
     {
      "nombre": "HORA_DESDE",
      "tipo": "hora",
      "obligatoria": true
     },
     {
      "nombre": "HORA_HASTA",
      "tipo": "hora",
      "obligatoria": true
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     },
     {
      "nombre": "FECHA_DESDE",
      "tipo": "fecha"
     },
     {
      "nombre": "FECHA_HASTA",
      "tipo": "fecha"
     }
    ],
    "restricciones": {
     "disponibilidad_campos_pkey": [
      "ID"
     ],
     "disponibilidad_campos_id_formato": [
      "ID"
     ],
     "disponibilidad_campos_id_campo_temporada_fkey": [
      "ID_CAMPO_TEMPORADA"
     ],
     "disponibilidad_campos_dia_semana_valores": [
      "DIA_SEMANA"
     ]
    }
   },
   "CALENDARIO": {
    "db": "calendario",
    "clave": "FECHA",
    "columnas": [
     {
      "nombre": "FECHA",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "FESTIVO",
      "tipo": "booleano"
     },
     {
      "nombre": "DESCANSO",
      "tipo": "booleano"
     },
     {
      "nombre": "MOTIVO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     },
     {
      "nombre": "REVISAR",
      "tipo": "booleano"
     }
    ],
    "restricciones": {
     "calendario_pkey": [
      "FECHA"
     ]
    }
   },
   "HUECOS": {
    "db": "huecos",
    "clave": "ID",
    "prefijo": "HUE",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "LIGAS"
     },
     {
      "nombre": "DIA_SEMANA",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Lunes",
       "Martes",
       "Miércoles",
       "Jueves",
       "Viernes",
       "Sábado",
       "Domingo"
      ]
     },
     {
      "nombre": "HORA",
      "tipo": "hora",
      "obligatoria": true
     },
     {
      "nombre": "ID_CAMPO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "CAMPOS"
     },
     {
      "nombre": "ID_ARBITRO",
      "tipo": "ref",
      "ref": "STAFF"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     },
     {
      "nombre": "FECHA_DESDE",
      "tipo": "fecha"
     },
     {
      "nombre": "FECHA_HASTA",
      "tipo": "fecha"
     }
    ],
    "restricciones": {
     "huecos_pkey": [
      "ID"
     ],
     "huecos_id_formato": [
      "ID"
     ],
     "huecos_id_liga_fkey": [
      "ID_LIGA"
     ],
     "huecos_dia_semana_valores": [
      "DIA_SEMANA"
     ],
     "huecos_id_campo_fkey": [
      "ID_CAMPO"
     ],
     "huecos_id_arbitro_fkey": [
      "ID_ARBITRO"
     ]
    }
   },
   "DIAS_COMPETICION": {
    "db": "dias_competicion",
    "clave": "ID",
    "prefijo": "DCO",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "COMPETICIONES"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "ID_CAMPO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "CAMPOS"
     },
     {
      "nombre": "HORA_DESDE",
      "tipo": "hora",
      "obligatoria": true
     },
     {
      "nombre": "HORA_HASTA",
      "tipo": "hora",
      "obligatoria": true
     },
     {
      "nombre": "FASE",
      "tipo": "lista",
      "valores": [
       "Grupos",
       "Eliminatoria",
       "Fase final"
      ]
     },
     {
      "nombre": "ID_ARBITRO",
      "tipo": "ref",
      "ref": "STAFF"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "dias_competicion_pkey": [
      "ID"
     ],
     "dias_competicion_id_formato": [
      "ID"
     ],
     "dias_competicion_id_competicion_fkey": [
      "ID_COMPETICION"
     ],
     "dias_competicion_id_campo_fkey": [
      "ID_CAMPO"
     ],
     "dias_competicion_fase_valores": [
      "FASE"
     ],
     "dias_competicion_id_arbitro_fkey": [
      "ID_ARBITRO"
     ],
     "dias_competicion_id_competicion_fecha_id_campo_hora_desde_key": [
      "ID_COMPETICION",
      "FECHA",
      "ID_CAMPO",
      "HORA_DESDE"
     ]
    }
   },
   "PARTIDOS": {
    "db": "partidos",
    "clave": "ID",
    "prefijo": "PAR",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "LIGAS"
     },
     {
      "nombre": "JORNADA",
      "tipo": "numero",
      "obligatoria": true
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "HORA",
      "tipo": "hora",
      "obligatoria": true
     },
     {
      "nombre": "ID_CAMPO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "CAMPOS"
     },
     {
      "nombre": "ID_HUECO",
      "tipo": "ref",
      "ref": "HUECOS"
     },
     {
      "nombre": "ID_ARBITRO",
      "tipo": "ref",
      "ref": "STAFF"
     },
     {
      "nombre": "ID_GESTOR",
      "tipo": "ref",
      "ref": "STAFF"
     },
     {
      "nombre": "ID_INSCRIPCION_LOCAL",
      "tipo": "ref",
      "ref": "INSCRIPCIONES_EQUIPOS"
     },
     {
      "nombre": "ID_INSCRIPCION_VISITANTE",
      "tipo": "ref",
      "ref": "INSCRIPCIONES_EQUIPOS"
     },
     {
      "nombre": "GOLES_LOCAL",
      "tipo": "numero"
     },
     {
      "nombre": "GOLES_VISITANTE",
      "tipo": "numero"
     },
     {
      "nombre": "ESTADO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Programado",
       "Jugado",
       "Aplazado",
       "Suspendido",
       "Anulado",
       "Libre"
      ]
     },
     {
      "nombre": "ID_ARBITRO_REAL",
      "tipo": "ref",
      "ref": "STAFF"
     },
     {
      "nombre": "MOTIVO",
      "tipo": "texto"
     },
     {
      "nombre": "ANULADO_POR",
      "tipo": "ref",
      "ref": "INSCRIPCIONES_EQUIPOS"
     },
     {
      "nombre": "ID_PARTIDO_ORIGEN",
      "tipo": "ref",
      "ref": "PARTIDOS"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "APLAZADO_POR",
      "tipo": "ref",
      "ref": "INSCRIPCIONES_EQUIPOS"
     },
     {
      "nombre": "AVISO_APLAZAMIENTO",
      "tipo": "fecha"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     },
     {
      "nombre": "FASE",
      "tipo": "texto"
     },
     {
      "nombre": "RONDA",
      "tipo": "lista",
      "valores": [
       "Dieciseisavos",
       "Octavos",
       "Cuartos",
       "Semifinal",
       "Final",
       "Tercer puesto"
      ]
     },
     {
      "nombre": "PUESTO_LOCAL",
      "tipo": "numero"
     },
     {
      "nombre": "PUESTO_VISITANTE",
      "tipo": "numero"
     },
     {
      "nombre": "PENALTIS_LOCAL",
      "tipo": "numero"
     },
     {
      "nombre": "PENALTIS_VISITANTE",
      "tipo": "numero"
     },
     {
      "nombre": "CRUCE",
      "tipo": "texto"
     },
     {
      "nombre": "ORIGEN_LOCAL",
      "tipo": "texto"
     },
     {
      "nombre": "ORIGEN_VISITANTE",
      "tipo": "texto"
     }
    ],
    "restricciones": {
     "partidos_pkey": [
      "ID"
     ],
     "partidos_id_formato": [
      "ID"
     ],
     "partidos_id_liga_fkey": [
      "ID_LIGA"
     ],
     "partidos_id_campo_fkey": [
      "ID_CAMPO"
     ],
     "partidos_id_hueco_fkey": [
      "ID_HUECO"
     ],
     "partidos_id_arbitro_fkey": [
      "ID_ARBITRO"
     ],
     "partidos_id_gestor_fkey": [
      "ID_GESTOR"
     ],
     "partidos_id_inscripcion_local_fkey": [
      "ID_INSCRIPCION_LOCAL"
     ],
     "partidos_id_inscripcion_visitante_fkey": [
      "ID_INSCRIPCION_VISITANTE"
     ],
     "partidos_estado_valores": [
      "ESTADO"
     ],
     "partidos_id_arbitro_real_fkey": [
      "ID_ARBITRO_REAL"
     ],
     "partidos_anulado_por_fkey": [
      "ANULADO_POR"
     ],
     "partidos_id_partido_origen_fkey": [
      "ID_PARTIDO_ORIGEN"
     ],
     "partidos_aplazado_por_fkey": [
      "APLAZADO_POR"
     ],
     "partidos_ronda_valores": [
      "RONDA"
     ],
     "partidos_id_campo_fecha_hora_key": [
      "ID_CAMPO",
      "FECHA",
      "HORA"
     ]
    }
   },
   "GOLES": {
    "db": "goles",
    "clave": "ID",
    "prefijo": "GOL",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_PARTIDO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "PARTIDOS"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "INSCRIPCIONES_EQUIPOS"
     },
     {
      "nombre": "ID_INSCRIPCION_JUGADORA",
      "tipo": "ref",
      "ref": "INSCRIPCIONES_JUGADORAS"
     },
     {
      "nombre": "ID_STAFF",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "STAFF"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "goles_pkey": [
      "ID"
     ],
     "goles_id_formato": [
      "ID"
     ],
     "goles_id_partido_fkey": [
      "ID_PARTIDO"
     ],
     "goles_id_inscripcion_equipo_fkey": [
      "ID_INSCRIPCION_EQUIPO"
     ],
     "goles_id_inscripcion_jugadora_fkey": [
      "ID_INSCRIPCION_JUGADORA"
     ],
     "goles_id_staff_fkey": [
      "ID_STAFF"
     ]
    }
   },
   "SANCIONES": {
    "db": "sanciones",
    "clave": "ID",
    "prefijo": "SAN",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_PARTIDO",
      "tipo": "ref",
      "ref": "PARTIDOS"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "INSCRIPCIONES_EQUIPOS"
     },
     {
      "nombre": "TIPO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "No presentado",
       "Aplazamiento fuera de plazo",
       "Aplazamiento sin carta",
       "Retraso",
       "Alineación indebida",
       "Conducta",
       "Otro"
      ]
     },
     {
      "nombre": "MOTIVO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "IMPORTE",
      "tipo": "importe"
     },
     {
      "nombre": "FECHA_PAGO",
      "tipo": "fecha"
     },
     {
      "nombre": "COMPENSACION",
      "tipo": "importe"
     },
     {
      "nombre": "FECHA_COMPENSACION",
      "tipo": "fecha"
     },
     {
      "nombre": "PARA_ARBITRO",
      "tipo": "importe"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "sanciones_pkey": [
      "ID"
     ],
     "sanciones_id_formato": [
      "ID"
     ],
     "sanciones_id_partido_fkey": [
      "ID_PARTIDO"
     ],
     "sanciones_id_inscripcion_equipo_fkey": [
      "ID_INSCRIPCION_EQUIPO"
     ],
     "sanciones_tipo_valores": [
      "TIPO"
     ]
    }
   },
   "STAFF": {
    "db": "staff",
    "clave": "ID",
    "prefijo": "STA",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "APODO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "APELLIDOS",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "FECHA_NACIMIENTO",
      "tipo": "fecha"
     },
     {
      "nombre": "TIPO_DOCUMENTO",
      "tipo": "lista",
      "valores": [
       "DNI",
       "NIE",
       "Pasaporte",
       "Otro"
      ]
     },
     {
      "nombre": "NUM_DOCUMENTO",
      "tipo": "texto"
     },
     {
      "nombre": "TELEFONO",
      "tipo": "texto"
     },
     {
      "nombre": "EMAIL",
      "tipo": "texto"
     },
     {
      "nombre": "TALLA",
      "tipo": "lista",
      "valores": [
       "XS",
       "S",
       "M",
       "L",
       "XL",
       "XXL"
      ]
     },
     {
      "nombre": "ES_ARBITRO",
      "tipo": "booleano"
     },
     {
      "nombre": "ES_GESTOR",
      "tipo": "booleano"
     },
     {
      "nombre": "ACTIVO",
      "tipo": "booleano"
     },
     {
      "nombre": "FECHA_ALTA",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     },
     {
      "nombre": "GUARDA_DINERO",
      "tipo": "booleano"
     },
     {
      "nombre": "PERSONA",
      "tipo": "persona"
     },
     {
      "nombre": "FECHA_BAJA",
      "tipo": "fecha"
     }
    ],
    "restricciones": {
     "staff_pkey": [
      "ID"
     ],
     "staff_id_formato": [
      "ID"
     ],
     "staff_tipo_documento_valores": [
      "TIPO_DOCUMENTO"
     ],
     "staff_talla_valores": [
      "TALLA"
     ],
     "staff_persona_fkey": [
      "PERSONA"
     ],
     "staff_apodo_key": [
      "APODO"
     ],
     "staff_tipo_documento_num_documento_key": [
      "TIPO_DOCUMENTO",
      "NUM_DOCUMENTO"
     ],
     "staff_telefono_key": [
      "TELEFONO"
     ],
     "staff_persona_key": [
      "PERSONA"
     ]
    }
   },
   "DISPONIBILIDAD_STAFF": {
    "db": "disponibilidad_staff",
    "clave": "ID",
    "prefijo": "DST",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_STAFF",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "STAFF"
     },
     {
      "nombre": "DIA_SEMANA",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Lunes",
       "Martes",
       "Miércoles",
       "Jueves",
       "Viernes",
       "Sábado",
       "Domingo"
      ]
     },
     {
      "nombre": "HORA_DESDE",
      "tipo": "hora",
      "obligatoria": true
     },
     {
      "nombre": "HORA_HASTA",
      "tipo": "hora",
      "obligatoria": true
     },
     {
      "nombre": "FECHA_DESDE",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "FECHA_HASTA",
      "tipo": "fecha"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "disponibilidad_staff_pkey": [
      "ID"
     ],
     "disponibilidad_staff_id_formato": [
      "ID"
     ],
     "disponibilidad_staff_id_staff_fkey": [
      "ID_STAFF"
     ],
     "disponibilidad_staff_dia_semana_valores": [
      "DIA_SEMANA"
     ]
    }
   },
   "CONFIG": {
    "db": "config",
    "clave": "ID",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "VALOR",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "PARA_QUE",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "config_pkey": [
      "ID"
     ]
    }
   },
   "MOVIMIENTOS": {
    "db": "movimientos",
    "clave": "ID",
    "prefijo": "MOV",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "TIPO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Ingreso",
       "Gasto",
       "Interno"
      ]
     },
     {
      "nombre": "CONCEPTO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "ID_CATEGORIA",
      "tipo": "ref",
      "ref": "CATEGORIAS"
     },
     {
      "nombre": "BASE",
      "tipo": "importe",
      "obligatoria": true
     },
     {
      "nombre": "TIPO_IVA",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "21%",
       "10%",
       "4%",
       "0%"
      ]
     },
     {
      "nombre": "ID_CUENTA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "CUENTAS"
     },
     {
      "nombre": "ID_CUENTA_DESTINO",
      "tipo": "ref",
      "ref": "CUENTAS"
     },
     {
      "nombre": "ID_CONTRAPARTE",
      "tipo": "ref",
      "ref": "CONTRAPARTES"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "TEMPORADAS"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "ref",
      "ref": "COMPETICIONES"
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "ref",
      "ref": "LIGAS"
     },
     {
      "nombre": "REF_TIPO",
      "tipo": "texto"
     },
     {
      "nombre": "REF_ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_FACTURA",
      "tipo": "ref",
      "ref": "FACTURAS"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "BORRADO",
      "tipo": "fecha"
     },
     {
      "nombre": "MOTIVO_BORRADO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COBRO",
      "tipo": "ref",
      "ref": "COBROS"
     },
     {
      "nombre": "PARTE",
      "tipo": "lista",
      "valores": [
       "Señal",
       "Inscripción",
       "Redondeo",
       "Camisetas",
       "Redondeo camisetas",
       "De más",
       "Devolución"
      ]
     },
     {
      "nombre": "EXTRAORDINARIO",
      "tipo": "booleano"
     },
     {
      "nombre": "SIN_FACTURA",
      "tipo": "lista",
      "valores": [
       "Este cargo",
       "Siempre"
      ]
     },
     {
      "nombre": "IVA_NO_RECUPERABLE",
      "tipo": "booleano"
     },
     {
      "nombre": "ID_DEVUELVE",
      "tipo": "ref",
      "ref": "MOVIMIENTOS"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "movimientos_pkey": [
      "ID"
     ],
     "movimientos_id_formato": [
      "ID"
     ],
     "movimientos_tipo_valores": [
      "TIPO"
     ],
     "movimientos_id_categoria_fkey": [
      "ID_CATEGORIA"
     ],
     "movimientos_tipo_iva_valores": [
      "TIPO_IVA"
     ],
     "movimientos_id_cuenta_fkey": [
      "ID_CUENTA"
     ],
     "movimientos_id_cuenta_destino_fkey": [
      "ID_CUENTA_DESTINO"
     ],
     "movimientos_id_contraparte_fkey": [
      "ID_CONTRAPARTE"
     ],
     "movimientos_id_temporada_fkey": [
      "ID_TEMPORADA"
     ],
     "movimientos_id_competicion_fkey": [
      "ID_COMPETICION"
     ],
     "movimientos_id_liga_fkey": [
      "ID_LIGA"
     ],
     "movimientos_id_factura_fkey": [
      "ID_FACTURA"
     ],
     "movimientos_id_cobro_fkey": [
      "ID_COBRO"
     ],
     "movimientos_parte_valores": [
      "PARTE"
     ],
     "movimientos_sin_factura_valores": [
      "SIN_FACTURA"
     ],
     "movimientos_id_devuelve_fkey": [
      "ID_DEVUELVE"
     ],
     "movimientos_id_cobro_parte_key": [
      "ID_COBRO",
      "PARTE"
     ]
    }
   },
   "CATEGORIAS": {
    "db": "categorias",
    "clave": "ID",
    "prefijo": "CAT",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "TIPO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Ingreso",
       "Gasto"
      ]
     },
     {
      "nombre": "GRUPO",
      "tipo": "texto"
     },
     {
      "nombre": "CUENTA_COMO",
      "tipo": "lista",
      "valores": [
       "Jugar",
       "Estructura",
       "Impuestos"
      ]
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "categorias_pkey": [
      "ID"
     ],
     "categorias_id_formato": [
      "ID"
     ],
     "categorias_tipo_valores": [
      "TIPO"
     ],
     "categorias_cuenta_como_valores": [
      "CUENTA_COMO"
     ],
     "categorias_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "CUENTAS": {
    "db": "cuentas",
    "clave": "ID",
    "prefijo": "CUE",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "TIPO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Banco",
       "Caja",
       "Socio"
      ]
     },
     {
      "nombre": "ID_STAFF",
      "tipo": "ref",
      "ref": "STAFF"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "cuentas_pkey": [
      "ID"
     ],
     "cuentas_id_formato": [
      "ID"
     ],
     "cuentas_tipo_valores": [
      "TIPO"
     ],
     "cuentas_id_staff_fkey": [
      "ID_STAFF"
     ],
     "cuentas_nombre_key": [
      "NOMBRE"
     ],
     "cuentas_id_staff_key": [
      "ID_STAFF"
     ]
    }
   },
   "CONTRAPARTES": {
    "db": "contrapartes",
    "clave": "ID",
    "prefijo": "CTR",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "TIPO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Proveedor",
       "Instalación",
       "Sponsor",
       "Staff",
       "Gestoría",
       "Otro"
      ]
     },
     {
      "nombre": "CONTACTO",
      "tipo": "texto"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "contrapartes_pkey": [
      "ID"
     ],
     "contrapartes_id_formato": [
      "ID"
     ],
     "contrapartes_tipo_valores": [
      "TIPO"
     ],
     "contrapartes_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "FACTURAS": {
    "db": "facturas",
    "clave": "ID",
    "prefijo": "FAC",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "TIPO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Emitida",
       "Recibida",
       "Ticket"
      ]
     },
     {
      "nombre": "NUMERO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "ID_CONTRAPARTE",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "CONTRAPARTES"
     },
     {
      "nombre": "BASE",
      "tipo": "importe",
      "obligatoria": true
     },
     {
      "nombre": "TIPO_IVA",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "21%",
       "10%",
       "4%",
       "0%"
      ]
     },
     {
      "nombre": "ARCHIVO_URL",
      "tipo": "texto"
     },
     {
      "nombre": "ID_FACTURA_RECTIFICADA",
      "tipo": "ref",
      "ref": "FACTURAS"
     },
     {
      "nombre": "REF_TIPO",
      "tipo": "texto"
     },
     {
      "nombre": "REF_ID",
      "tipo": "texto"
     },
     {
      "nombre": "FISCAL_NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "FISCAL_NIF",
      "tipo": "texto"
     },
     {
      "nombre": "FISCAL_DIRECCION",
      "tipo": "texto"
     },
     {
      "nombre": "ESTADO",
      "tipo": "lista",
      "valores": [
       "Pendiente",
       "Pagada",
       "Anulada"
      ]
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "MANDADA_A",
      "tipo": "texto"
     },
     {
      "nombre": "MANDADA_EL",
      "tipo": "fecha_hora"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "facturas_pkey": [
      "ID"
     ],
     "facturas_id_formato": [
      "ID"
     ],
     "facturas_tipo_valores": [
      "TIPO"
     ],
     "facturas_id_contraparte_fkey": [
      "ID_CONTRAPARTE"
     ],
     "facturas_tipo_iva_valores": [
      "TIPO_IVA"
     ],
     "facturas_id_factura_rectificada_fkey": [
      "ID_FACTURA_RECTIFICADA"
     ],
     "facturas_estado_valores": [
      "ESTADO"
     ],
     "facturas_tipo_numero_key": [
      "TIPO",
      "NUMERO"
     ]
    }
   },
   "PRESUPUESTOS": {
    "db": "presupuestos",
    "clave": "ID",
    "prefijo": "PRS",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "TEMPORADAS"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "ref",
      "ref": "COMPETICIONES"
     },
     {
      "nombre": "ID_CATEGORIA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "CATEGORIAS"
     },
     {
      "nombre": "IMPORTE",
      "tipo": "importe",
      "obligatoria": true
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "presupuestos_pkey": [
      "ID"
     ],
     "presupuestos_id_formato": [
      "ID"
     ],
     "presupuestos_id_temporada_fkey": [
      "ID_TEMPORADA"
     ],
     "presupuestos_id_competicion_fkey": [
      "ID_COMPETICION"
     ],
     "presupuestos_id_categoria_fkey": [
      "ID_CATEGORIA"
     ],
     "presupuestos_id_temporada_id_competicion_id_categoria_key": [
      "ID_TEMPORADA",
      "ID_COMPETICION",
      "ID_CATEGORIA"
     ]
    }
   },
   "TARIFAS": {
    "db": "tarifas",
    "clave": "ID",
    "prefijo": "TAR",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "TEMPORADAS"
     },
     {
      "nombre": "CONCEPTO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Inscripción equipo",
       "Árbitro partido",
       "Gestor partido",
       "Gestor jornada",
       "Camiseta"
      ]
     },
     {
      "nombre": "REF_ID",
      "tipo": "texto"
     },
     {
      "nombre": "UNIDADES_DESDE",
      "tipo": "numero"
     },
     {
      "nombre": "UNIDADES_HASTA",
      "tipo": "numero"
     },
     {
      "nombre": "PRECIO",
      "tipo": "importe",
      "obligatoria": true
     },
     {
      "nombre": "TIPO_IVA",
      "tipo": "lista",
      "valores": [
       "21%",
       "10%",
       "4%",
       "0%"
      ]
     },
     {
      "nombre": "FECHA_DESDE",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "FECHA_HASTA",
      "tipo": "fecha"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "tarifas_pkey": [
      "ID"
     ],
     "tarifas_id_formato": [
      "ID"
     ],
     "tarifas_id_temporada_fkey": [
      "ID_TEMPORADA"
     ],
     "tarifas_concepto_valores": [
      "CONCEPTO"
     ],
     "tarifas_tipo_iva_valores": [
      "TIPO_IVA"
     ],
     "tarifas_id_temporada_concepto_ref_id_unidades_desde_fe_be286e3b": [
      "ID_TEMPORADA",
      "CONCEPTO",
      "REF_ID",
      "UNIDADES_DESDE",
      "FECHA_DESDE"
     ]
    }
   },
   "IVA_TRIMESTRES": {
    "db": "iva_trimestres",
    "clave": "ID",
    "prefijo": "IVT",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "INICIO",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "BASE_303",
      "tipo": "importe"
     },
     {
      "nombre": "DEVENGADO_303",
      "tipo": "importe"
     },
     {
      "nombre": "DEDUCIBLE_303",
      "tipo": "importe"
     },
     {
      "nombre": "RESULTADO_303",
      "tipo": "importe"
     },
     {
      "nombre": "COMPENSADO_303",
      "tipo": "importe"
     },
     {
      "nombre": "A_INGRESAR_303",
      "tipo": "importe"
     },
     {
      "nombre": "FUENTE",
      "tipo": "texto"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "DOCUMENTOS",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "iva_trimestres_pkey": [
      "ID"
     ],
     "iva_trimestres_id_formato": [
      "ID"
     ],
     "iva_trimestres_inicio_key": [
      "INICIO"
     ]
    }
   },
   "EXTRACTO_BANCO": {
    "db": "extracto_banco",
    "clave": "ID",
    "prefijo": "EXB",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_CUENTA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "CUENTAS"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "CONCEPTO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "IMPORTE",
      "tipo": "importe",
      "obligatoria": true
     },
     {
      "nombre": "SALDO",
      "tipo": "importe"
     },
     {
      "nombre": "TRAIDO",
      "tipo": "fecha_hora",
      "obligatoria": true
     },
     {
      "nombre": "QUIEN",
      "tipo": "persona"
     },
     {
      "nombre": "ID_MOVIMIENTO",
      "tipo": "ref",
      "ref": "MOVIMIENTOS"
     },
     {
      "nombre": "ID_COBRO",
      "tipo": "ref",
      "ref": "COBROS"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "extracto_banco_pkey": [
      "ID"
     ],
     "extracto_banco_id_formato": [
      "ID"
     ],
     "extracto_banco_id_cuenta_fkey": [
      "ID_CUENTA"
     ],
     "extracto_banco_quien_fkey": [
      "QUIEN"
     ],
     "extracto_banco_id_movimiento_fkey": [
      "ID_MOVIMIENTO"
     ],
     "extracto_banco_id_cobro_fkey": [
      "ID_COBRO"
     ]
    }
   },
   "TAREAS_EQUIPO": {
    "db": "tareas_equipo",
    "clave": "ID",
    "prefijo": "T",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "EPICA",
      "tipo": "lista",
      "obligatoria": true,
      "de": "EPICAS_EQUIPO.EPICA"
     },
     {
      "nombre": "TITULO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "P",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "!",
       "!!",
       "!!!",
       "!!!!"
      ]
     },
     {
      "nombre": "T",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "XS",
       "S",
       "M",
       "L",
       "XL"
      ]
     },
     {
      "nombre": "ASIGNADO",
      "tipo": "persona"
     },
     {
      "nombre": "ESTADO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "No iniciada",
       "En curso",
       "Bloqueada",
       "Pendiente de revisión",
       "Completada",
       "Eliminada"
      ]
     },
     {
      "nombre": "FECHA_CIERRE",
      "tipo": "fecha"
     },
     {
      "nombre": "DEADLINE",
      "tipo": "fecha"
     },
     {
      "nombre": "DISPONIBLE_DESDE",
      "tipo": "fecha"
     },
     {
      "nombre": "DESCRIPCION",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "DOCUMENTOS_RELEVANTES",
      "tipo": "texto"
     },
     {
      "nombre": "CONCLUSIONES",
      "tipo": "texto"
     },
     {
      "nombre": "MOTIVO_BLOQUEO",
      "tipo": "texto"
     },
     {
      "nombre": "BLOQUEO_AUTO",
      "tipo": "booleano"
     },
     {
      "nombre": "CREADA",
      "tipo": "fecha_hora"
     },
     {
      "nombre": "CREADA_POR",
      "tipo": "persona"
     }
    ],
    "restricciones": {
     "tareas_equipo_pkey": [
      "ID"
     ],
     "tareas_equipo_id_formato": [
      "ID"
     ],
     "tareas_equipo_epica_fkey": [
      "EPICA"
     ],
     "tareas_equipo_p_valores": [
      "P"
     ],
     "tareas_equipo_t_valores": [
      "T"
     ],
     "tareas_equipo_asignado_fkey": [
      "ASIGNADO"
     ],
     "tareas_equipo_estado_valores": [
      "ESTADO"
     ],
     "tareas_equipo_creada_por_fkey": [
      "CREADA_POR"
     ]
    }
   },
   "EPICAS_EQUIPO": {
    "db": "epicas_equipo",
    "clave": "ID",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "EPICA",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "AREA",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Competición",
       "Operaciones",
       "Comunicación",
       "Crecimiento",
       "Empresa",
       "Herramientas"
      ]
     },
     {
      "nombre": "QUE_ENTRA",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "epicas_equipo_pkey": [
      "ID"
     ],
     "epicas_equipo_area_valores": [
      "AREA"
     ],
     "epicas_equipo_epica_key": [
      "EPICA"
     ]
    }
   },
   "HISTORIAL_TAREAS": {
    "db": "historial_tareas",
    "clave": "ID",
    "prefijo": "HT",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_TAREA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "TAREAS_EQUIPO"
     },
     {
      "nombre": "CUANDO",
      "tipo": "fecha_hora",
      "obligatoria": true
     },
     {
      "nombre": "QUIEN",
      "tipo": "persona"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "TIPO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Creada",
       "Estado",
       "Cambio"
      ]
     },
     {
      "nombre": "ESTADO_ANTES",
      "tipo": "lista",
      "valores": [
       "No iniciada",
       "En curso",
       "Bloqueada",
       "Pendiente de revisión",
       "Completada",
       "Eliminada"
      ]
     },
     {
      "nombre": "ESTADO_DESPUES",
      "tipo": "lista",
      "valores": [
       "No iniciada",
       "En curso",
       "Bloqueada",
       "Pendiente de revisión",
       "Completada",
       "Eliminada"
      ]
     },
     {
      "nombre": "TEXTO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "ORIGEN",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Plataforma",
       "Automático",
       "Excel"
      ]
     }
    ],
    "restricciones": {
     "historial_tareas_pkey": [
      "ID"
     ],
     "historial_tareas_id_formato": [
      "ID"
     ],
     "historial_tareas_id_tarea_fkey": [
      "ID_TAREA"
     ],
     "historial_tareas_quien_fkey": [
      "QUIEN"
     ],
     "historial_tareas_tipo_valores": [
      "TIPO"
     ],
     "historial_tareas_estado_antes_valores": [
      "ESTADO_ANTES"
     ],
     "historial_tareas_estado_despues_valores": [
      "ESTADO_DESPUES"
     ],
     "historial_tareas_origen_valores": [
      "ORIGEN"
     ]
    }
   },
   "INSCRIPCIONES_EQUIPOS": {
    "db": "inscripciones_equipos",
    "clave": "ID",
    "prefijo": "IE",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_EQUIPO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "EQUIPOS"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "COMPETICIONES"
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "ref",
      "ref": "LIGAS"
     },
     {
      "nombre": "NOMBRE_EQUIPO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "ID_CAPITANA",
      "tipo": "ref",
      "ref": "JUGADORAS"
     },
     {
      "nombre": "NIVEL",
      "tipo": "lista",
      "valores": [
       "1",
       "2",
       "3",
       "4",
       "5"
      ]
     },
     {
      "nombre": "EXPERIENCIA",
      "tipo": "texto"
     },
     {
      "nombre": "DISPONIBILIDAD",
      "tipo": "texto"
     },
     {
      "nombre": "PREFERENCIA_HORARIA",
      "tipo": "texto"
     },
     {
      "nombre": "COMENTARIOS",
      "tipo": "texto"
     },
     {
      "nombre": "NUM_JUGADORAS",
      "tipo": "numero"
     },
     {
      "nombre": "BUSCA_JUGADORAS",
      "tipo": "booleano"
     },
     {
      "nombre": "CUANTAS_BUSCA",
      "tipo": "numero"
     },
     {
      "nombre": "FACTURA_NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "FACTURA_NIF",
      "tipo": "texto"
     },
     {
      "nombre": "FACTURA_DIRECCION",
      "tipo": "texto"
     },
     {
      "nombre": "FACTURA_EMAIL",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COLOR",
      "tipo": "ref",
      "ref": "COLORES"
     },
     {
      "nombre": "ID_RESPONSABLE",
      "tipo": "ref",
      "ref": "STAFF"
     },
     {
      "nombre": "ESTADO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Solicitada",
       "Confirmada",
       "Baja"
      ]
     },
     {
      "nombre": "FECHA_INSCRIPCION",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "ORIGEN",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Formulario",
       "Clasificación",
       "Histórico",
       "Manual"
      ]
     },
     {
      "nombre": "ID_INSCRIPCION_ORIGEN",
      "tipo": "ref",
      "ref": "INSCRIPCIONES_EQUIPOS"
     },
     {
      "nombre": "MENSAJE_INICIAL_ENVIADO",
      "tipo": "booleano"
     },
     {
      "nombre": "GRUPO_CREADO",
      "tipo": "booleano"
     },
     {
      "nombre": "EN_XPORTY",
      "tipo": "booleano"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     },
     {
      "nombre": "AVISO_LIGA_ENVIADO",
      "tipo": "booleano"
     },
     {
      "nombre": "FASE_FINAL",
      "tipo": "texto"
     },
     {
      "nombre": "TEXTOS_VERSION",
      "tipo": "texto"
     },
     {
      "nombre": "CAPITANA_MENOR",
      "tipo": "booleano"
     },
     {
      "nombre": "CONTACTO_NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "CONTACTO_TELEFONO",
      "tipo": "texto"
     },
     {
      "nombre": "CONTACTO_EMAIL",
      "tipo": "texto"
     },
     {
      "nombre": "SELECCION",
      "tipo": "texto"
     },
     {
      "nombre": "SENAL_BAJA",
      "tipo": "lista",
      "valores": [
       "Se queda",
       "Devolver"
      ]
     },
     {
      "nombre": "AVISO_SENAL",
      "tipo": "fecha"
     },
     {
      "nombre": "RECORDATORIO_SENAL",
      "tipo": "fecha"
     },
     {
      "nombre": "SIN_SENAL",
      "tipo": "texto"
     },
     {
      "nombre": "COBRO_BAJA",
      "tipo": "lista",
      "valores": [
       "Todo",
       "Lo jugado"
      ]
     },
     {
      "nombre": "BAJA_JUGADOS",
      "tipo": "numero"
     },
     {
      "nombre": "BAJA_PARTIDOS",
      "tipo": "numero"
     },
     {
      "nombre": "SALE_DE_ESPERA",
      "tipo": "fecha"
     }
    ],
    "restricciones": {
     "inscripciones_equipos_pkey": [
      "ID"
     ],
     "inscripciones_equipos_id_formato": [
      "ID"
     ],
     "inscripciones_equipos_id_equipo_fkey": [
      "ID_EQUIPO"
     ],
     "inscripciones_equipos_id_competicion_fkey": [
      "ID_COMPETICION"
     ],
     "inscripciones_equipos_id_liga_fkey": [
      "ID_LIGA"
     ],
     "inscripciones_equipos_id_capitana_fkey": [
      "ID_CAPITANA"
     ],
     "inscripciones_equipos_nivel_valores": [
      "NIVEL"
     ],
     "inscripciones_equipos_id_color_fkey": [
      "ID_COLOR"
     ],
     "inscripciones_equipos_id_responsable_fkey": [
      "ID_RESPONSABLE"
     ],
     "inscripciones_equipos_estado_valores": [
      "ESTADO"
     ],
     "inscripciones_equipos_origen_valores": [
      "ORIGEN"
     ],
     "inscripciones_equipos_id_inscripcion_origen_fkey": [
      "ID_INSCRIPCION_ORIGEN"
     ],
     "inscripciones_equipos_senal_baja_valores": [
      "SENAL_BAJA"
     ],
     "inscripciones_equipos_cobro_baja_valores": [
      "COBRO_BAJA"
     ],
     "inscripciones_equipos_id_equipo_id_competicion_key": [
      "ID_EQUIPO",
      "ID_COMPETICION"
     ]
    }
   },
   "FOTOS": {
    "db": "fotos",
    "clave": "ID",
    "prefijo": "FOT",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_JUGADORA",
      "tipo": "ref",
      "ref": "JUGADORAS"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "ref",
      "ref": "INSCRIPCIONES_EQUIPOS"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "TEMPORADAS"
     },
     {
      "nombre": "ARCHIVO_URL",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "NOMBRE_ORIGINAL",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "ESTADO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Vinculada",
       "Sin vincular"
      ]
     },
     {
      "nombre": "PUBLICABLE",
      "tipo": "booleano"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "MOTIVO",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "fotos_pkey": [
      "ID"
     ],
     "fotos_id_formato": [
      "ID"
     ],
     "fotos_id_jugadora_fkey": [
      "ID_JUGADORA"
     ],
     "fotos_id_inscripcion_equipo_fkey": [
      "ID_INSCRIPCION_EQUIPO"
     ],
     "fotos_id_temporada_fkey": [
      "ID_TEMPORADA"
     ],
     "fotos_estado_valores": [
      "ESTADO"
     ],
     "fotos_archivo_url_key": [
      "ARCHIVO_URL"
     ]
    }
   },
   "EQUIPOS_INSCRITOS": {
    "db": "equipos_inscritos",
    "clave": "ID",
    "de": "INSCRIPCIONES_EQUIPOS",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_EQUIPO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "EQUIPOS"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "COMPETICIONES"
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "ref",
      "ref": "LIGAS"
     },
     {
      "nombre": "NOMBRE_EQUIPO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "ID_COLOR",
      "tipo": "ref",
      "ref": "COLORES"
     },
     {
      "nombre": "ESTADO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Solicitada",
       "Confirmada",
       "Baja"
      ]
     },
     {
      "nombre": "FASE_FINAL",
      "tipo": "texto"
     },
     {
      "nombre": "SELECCION",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "STAFF_NOMBRES": {
    "db": "staff_nombres",
    "clave": "ID",
    "de": "STAFF",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "APODO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "ES_ARBITRO",
      "tipo": "booleano"
     },
     {
      "nombre": "ES_GESTOR",
      "tipo": "booleano"
     },
     {
      "nombre": "ACTIVO",
      "tipo": "booleano"
     }
    ],
    "restricciones": {}
   },
   "PLANTILLAS": {
    "db": "plantillas",
    "clave": "ID",
    "de": "INSCRIPCIONES_JUGADORAS",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_JUGADORA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "JUGADORAS"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "INSCRIPCIONES_EQUIPOS"
     },
     {
      "nombre": "DORSAL",
      "tipo": "texto"
     },
     {
      "nombre": "ESTADO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Activa",
       "Baja",
       "Pendiente"
      ]
     },
     {
      "nombre": "TALLA",
      "tipo": "lista",
      "valores": [
       "XS",
       "S",
       "M",
       "L",
       "XL",
       "XXL"
      ]
     },
     {
      "nombre": "COMPLETA",
      "tipo": "booleano"
     },
     {
      "nombre": "ES_CAPITANA",
      "tipo": "booleano"
     }
    ],
    "restricciones": {}
   },
   "NOMBRES_JUGADORAS": {
    "db": "nombres_jugadoras",
    "clave": "ID",
    "de": "JUGADORAS",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "CONTACTOS_CAPITANAS": {
    "db": "contactos_capitanas",
    "clave": "ID_INSCRIPCION_EQUIPO",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_JUGADORA",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "TELEFONO",
      "tipo": "texto"
     },
     {
      "nombre": "EMAIL",
      "tipo": "texto"
     },
     {
      "nombre": "VIA",
      "tipo": "texto"
     },
     {
      "nombre": "A_QUIEN",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "CLASIFICACION": {
    "db": "clasificacion",
    "clave": "ID_INSCRIPCION_EQUIPO",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID_LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "PUESTO",
      "tipo": "numero"
     },
     {
      "nombre": "PJ",
      "tipo": "numero"
     },
     {
      "nombre": "PG",
      "tipo": "numero"
     },
     {
      "nombre": "PE",
      "tipo": "numero"
     },
     {
      "nombre": "PP",
      "tipo": "numero"
     },
     {
      "nombre": "GF",
      "tipo": "numero"
     },
     {
      "nombre": "GC",
      "tipo": "numero"
     },
     {
      "nombre": "DG",
      "tipo": "numero"
     },
     {
      "nombre": "PTS",
      "tipo": "numero"
     },
     {
      "nombre": "POR_JUGAR",
      "tipo": "numero"
     },
     {
      "nombre": "RACHA",
      "tipo": "texto"
     },
     {
      "nombre": "BAJA",
      "tipo": "booleano"
     },
     {
      "nombre": "DESEMPATE",
      "tipo": "texto"
     },
     {
      "nombre": "DESEMPATE_PROVISIONAL",
      "tipo": "booleano"
     }
    ],
    "restricciones": {}
   },
   "LIGAS_RESUMEN": {
    "db": "ligas_resumen",
    "clave": "ID_LIGA",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID_LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "JUGADOS",
      "tipo": "numero"
     },
     {
      "nombre": "GOLES",
      "tipo": "numero"
     }
    ],
    "restricciones": {}
   },
   "GOLEADORAS": {
    "db": "goleadoras",
    "clave": "ID_INSCRIPCION_JUGADORA",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID_LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_JUGADORA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_JUGADORA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "GOLES",
      "tipo": "numero"
     },
     {
      "nombre": "PUESTO",
      "tipo": "numero"
     }
    ],
    "restricciones": {}
   },
   "DISENOS_PUBLICOS": {
    "db": "disenos_publicos",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "DISENO",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "HISTORIAL_JUGADORAS": {
    "db": "historial_jugadoras",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_JUGADORA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "DORSAL",
      "tipo": "texto"
     },
     {
      "nombre": "PARTIDOS",
      "tipo": "numero"
     },
     {
      "nombre": "GOLES",
      "tipo": "numero"
     },
     {
      "nombre": "SIN_APUNTAR",
      "tipo": "numero"
     }
    ],
    "restricciones": {}
   },
   "PARTIDOS_DETALLE": {
    "db": "partidos_detalle",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "GESTIONA",
      "tipo": "booleano"
     },
     {
      "nombre": "PUEDE",
      "tipo": "texto"
     },
     {
      "nombre": "MOVER",
      "tipo": "booleano"
     },
     {
      "nombre": "POR_RECUPERAR",
      "tipo": "booleano"
     },
     {
      "nombre": "RECUPERAR",
      "tipo": "booleano"
     },
     {
      "nombre": "RECUPERACION",
      "tipo": "texto"
     },
     {
      "nombre": "RECUPERA_FECHA",
      "tipo": "fecha"
     },
     {
      "nombre": "RECUPERA_HORA",
      "tipo": "hora"
     },
     {
      "nombre": "RECUPERA_CAMPO",
      "tipo": "texto"
     },
     {
      "nombre": "DEBE_LOCAL",
      "tipo": "importe"
     },
     {
      "nombre": "DEBE_VISITANTE",
      "tipo": "importe"
     },
     {
      "nombre": "SIN_SANCION",
      "tipo": "booleano"
     },
     {
      "nombre": "INDEBIDA",
      "tipo": "booleano"
     }
    ],
    "restricciones": {}
   },
   "JORNADAS": {
    "db": "jornadas",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "JORNADA",
      "tipo": "numero"
     },
     {
      "nombre": "MOVIBLE",
      "tipo": "booleano"
     },
     {
      "nombre": "MOTIVO",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha"
     }
    ],
    "restricciones": {}
   },
   "LIGAS_GESTIONADAS": {
    "db": "ligas_gestionadas",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "EQUIPOS_DETALLE": {
    "db": "equipos_detalle",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "GESTIONA",
      "tipo": "booleano"
     },
     {
      "nombre": "DEBE",
      "tipo": "importe"
     },
     {
      "nombre": "CARTA_USADA",
      "tipo": "texto"
     },
     {
      "nombre": "CARTA_USADA_FECHA",
      "tipo": "fecha"
     }
    ],
    "restricciones": {}
   },
   "PARTIDOS_PUBLICOS": {
    "db": "partidos_publicos",
    "clave": "ID",
    "de": "PARTIDOS",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "LIGAS"
     },
     {
      "nombre": "JORNADA",
      "tipo": "numero",
      "obligatoria": true
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha",
      "obligatoria": true
     },
     {
      "nombre": "HORA",
      "tipo": "hora",
      "obligatoria": true
     },
     {
      "nombre": "ID_CAMPO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "CAMPOS"
     },
     {
      "nombre": "ID_INSCRIPCION_LOCAL",
      "tipo": "ref",
      "ref": "INSCRIPCIONES_EQUIPOS"
     },
     {
      "nombre": "ID_INSCRIPCION_VISITANTE",
      "tipo": "ref",
      "ref": "INSCRIPCIONES_EQUIPOS"
     },
     {
      "nombre": "GOLES_LOCAL",
      "tipo": "numero"
     },
     {
      "nombre": "GOLES_VISITANTE",
      "tipo": "numero"
     },
     {
      "nombre": "ESTADO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Programado",
       "Jugado",
       "Aplazado",
       "Suspendido",
       "Anulado",
       "Libre"
      ]
     },
     {
      "nombre": "ANULADO_POR",
      "tipo": "ref",
      "ref": "INSCRIPCIONES_EQUIPOS"
     },
     {
      "nombre": "ID_PARTIDO_ORIGEN",
      "tipo": "ref",
      "ref": "PARTIDOS"
     },
     {
      "nombre": "APLAZADO_POR",
      "tipo": "ref",
      "ref": "INSCRIPCIONES_EQUIPOS"
     },
     {
      "nombre": "FASE",
      "tipo": "texto"
     },
     {
      "nombre": "RONDA",
      "tipo": "lista",
      "valores": [
       "Dieciseisavos",
       "Octavos",
       "Cuartos",
       "Semifinal",
       "Final",
       "Tercer puesto"
      ]
     },
     {
      "nombre": "PUESTO_LOCAL",
      "tipo": "numero"
     },
     {
      "nombre": "PUESTO_VISITANTE",
      "tipo": "numero"
     },
     {
      "nombre": "PENALTIS_LOCAL",
      "tipo": "numero"
     },
     {
      "nombre": "PENALTIS_VISITANTE",
      "tipo": "numero"
     },
     {
      "nombre": "CRUCE",
      "tipo": "texto"
     },
     {
      "nombre": "ORIGEN_LOCAL",
      "tipo": "texto"
     },
     {
      "nombre": "ORIGEN_VISITANTE",
      "tipo": "texto"
     },
     {
      "nombre": "ARBITRO",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "GOLES_PUBLICOS": {
    "db": "goles_publicos",
    "clave": "ID",
    "de": "GOLES",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_PARTIDO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "PARTIDOS"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "INSCRIPCIONES_EQUIPOS"
     },
     {
      "nombre": "ID_INSCRIPCION_JUGADORA",
      "tipo": "ref",
      "ref": "INSCRIPCIONES_JUGADORAS"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "PERSONAS_AJUSTES": {
    "db": "personas_ajustes",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "PERSONA",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE_COMPLETO",
      "tipo": "texto"
     },
     {
      "nombre": "CORREO",
      "tipo": "texto"
     },
     {
      "nombre": "TELEFONO",
      "tipo": "texto"
     },
     {
      "nombre": "TALLA",
      "tipo": "texto"
     },
     {
      "nombre": "ES_ARBITRO",
      "tipo": "booleano"
     },
     {
      "nombre": "ES_GESTOR",
      "tipo": "booleano"
     },
     {
      "nombre": "ES_SOCIO",
      "tipo": "booleano"
     },
     {
      "nombre": "ACTIVO",
      "tipo": "booleano"
     },
     {
      "nombre": "FECHA_ALTA",
      "tipo": "fecha"
     },
     {
      "nombre": "FECHA_BAJA",
      "tipo": "fecha"
     },
     {
      "nombre": "GUARDA_DINERO",
      "tipo": "booleano"
     },
     {
      "nombre": "ENTRAR",
      "tipo": "texto"
     },
     {
      "nombre": "CAJA",
      "tipo": "texto"
     },
     {
      "nombre": "SALDO",
      "tipo": "importe"
     },
     {
      "nombre": "SALDO_DESDE",
      "tipo": "fecha"
     },
     {
      "nombre": "PITADOS",
      "tipo": "numero"
     },
     {
      "nombre": "NIVEL",
      "tipo": "numero"
     },
     {
      "nombre": "LIGAS",
      "tipo": "texto"
     },
     {
      "nombre": "PROXIMO_PARTIDO",
      "tipo": "fecha"
     },
     {
      "nombre": "CERTIFICADO_FECHA",
      "tipo": "fecha"
     },
     {
      "nombre": "COMPROMISO_ACEPTADO",
      "tipo": "fecha_hora"
     },
     {
      "nombre": "MENORES",
      "tipo": "texto"
     },
     {
      "nombre": "MENORES_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "OTRA_FICHA",
      "tipo": "texto"
     },
     {
      "nombre": "OTRA_UNE",
      "tipo": "booleano"
     }
    ],
    "restricciones": {}
   },
   "ECONOMIA_SALDOS": {
    "db": "economia_saldos",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "TIPO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_STAFF",
      "tipo": "texto"
     },
     {
      "nombre": "APODO",
      "tipo": "texto"
     },
     {
      "nombre": "STAFF_ACTIVO",
      "tipo": "booleano"
     },
     {
      "nombre": "SALDO",
      "tipo": "importe"
     },
     {
      "nombre": "DESDE",
      "tipo": "fecha"
     },
     {
      "nombre": "MOVIMIENTOS",
      "tipo": "numero"
     },
     {
      "nombre": "STAFF_BAJA",
      "tipo": "fecha"
     }
    ],
    "restricciones": {}
   },
   "ECONOMIA_RESULTADO": {
    "db": "economia_resultado",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "ID_CATEGORIA",
      "tipo": "texto"
     },
     {
      "nombre": "CATEGORIA",
      "tipo": "texto"
     },
     {
      "nombre": "TIPO",
      "tipo": "texto"
     },
     {
      "nombre": "GRUPO",
      "tipo": "texto"
     },
     {
      "nombre": "ES_REPARTO",
      "tipo": "booleano"
     },
     {
      "nombre": "ES_PAGO_IVA",
      "tipo": "booleano"
     },
     {
      "nombre": "PREVISTO",
      "tipo": "importe"
     },
     {
      "nombre": "HASTA_HOY",
      "tipo": "importe"
     },
     {
      "nombre": "PASA",
      "tipo": "booleano"
     },
     {
      "nombre": "CUENTA_COMO",
      "tipo": "texto"
     },
     {
      "nombre": "EXTRAORDINARIO",
      "tipo": "importe"
     }
    ],
    "restricciones": {}
   },
   "ECONOMIA_EQUIPOS": {
    "db": "economia_equipos",
    "clave": "ID_TEMPORADA",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_ANTERIOR",
      "tipo": "texto"
     },
     {
      "nombre": "EQUIPOS",
      "tipo": "numero"
     },
     {
      "nombre": "LIGA",
      "tipo": "numero"
     },
     {
      "nombre": "REPITEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {}
   },
   "ECONOMIA_PENDIENTE": {
    "db": "economia_pendiente",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "QUE",
      "tipo": "texto"
     },
     {
      "nombre": "REF_ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_FACTURA",
      "tipo": "texto"
     },
     {
      "nombre": "NUMERO",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha"
     },
     {
      "nombre": "TOTAL",
      "tipo": "importe"
     },
     {
      "nombre": "ARCHIVO_URL",
      "tipo": "texto"
     },
     {
      "nombre": "ID_MOVIMIENTO",
      "tipo": "texto"
     },
     {
      "nombre": "DETALLE",
      "tipo": "texto"
     },
     {
      "nombre": "ID_CONTRAPARTE",
      "tipo": "texto"
     },
     {
      "nombre": "CONTRAPARTE",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "IVA",
      "tipo": "importe"
     },
     {
      "nombre": "PROVEEDOR",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "ECONOMIA_SIN_CATEGORIA": {
    "db": "economia_sin_categoria",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "TIPO",
      "tipo": "texto"
     },
     {
      "nombre": "CONCEPTO",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha"
     },
     {
      "nombre": "TOTAL",
      "tipo": "importe"
     },
     {
      "nombre": "ID_CONTRAPARTE",
      "tipo": "texto"
     },
     {
      "nombre": "CONTRAPARTE",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "ECONOMIA_AVANCE": {
    "db": "economia_avance",
    "clave": "ID_COMPETICION",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "EQUIPOS",
      "tipo": "numero"
     },
     {
      "nombre": "JUGADOS",
      "tipo": "numero"
     },
     {
      "nombre": "PARTIDOS",
      "tipo": "numero"
     }
    ],
    "restricciones": {}
   },
   "ECONOMIA_COMPETICIONES": {
    "db": "economia_competiciones",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "TODAS",
      "tipo": "booleano"
     },
     {
      "nombre": "EQUIPOS",
      "tipo": "numero"
     },
     {
      "nombre": "JUGADOS",
      "tipo": "numero"
     },
     {
      "nombre": "PARTIDOS",
      "tipo": "numero"
     },
     {
      "nombre": "AVANCE",
      "tipo": "numero"
     },
     {
      "nombre": "INGRESOS",
      "tipo": "importe"
     },
     {
      "nombre": "GASTOS",
      "tipo": "importe"
     },
     {
      "nombre": "RESULTADO",
      "tipo": "importe"
     },
     {
      "nombre": "INGRESOS_IVA",
      "tipo": "importe"
     },
     {
      "nombre": "GASTOS_IVA",
      "tipo": "importe"
     },
     {
      "nombre": "RESULTADO_IVA",
      "tipo": "importe"
     },
     {
      "nombre": "PRESUPUESTO_INGRESOS",
      "tipo": "importe"
     },
     {
      "nombre": "PRESUPUESTO_GASTOS",
      "tipo": "importe"
     },
     {
      "nombre": "PRESUPUESTO",
      "tipo": "importe"
     },
     {
      "nombre": "DESVIACION",
      "tipo": "importe"
     },
     {
      "nombre": "ESPERADO",
      "tipo": "importe"
     },
     {
      "nombre": "DESVIACION_ESPERADA",
      "tipo": "importe"
     }
    ],
    "restricciones": {}
   },
   "ECONOMIA_PRESUPUESTO": {
    "db": "economia_presupuesto",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "ID_CATEGORIA",
      "tipo": "texto"
     },
     {
      "nombre": "CATEGORIA",
      "tipo": "texto"
     },
     {
      "nombre": "TIPO",
      "tipo": "texto"
     },
     {
      "nombre": "GRUPO",
      "tipo": "texto"
     },
     {
      "nombre": "ORIGEN",
      "tipo": "texto"
     },
     {
      "nombre": "PREVISTO",
      "tipo": "importe"
     },
     {
      "nombre": "REAL",
      "tipo": "importe"
     }
    ],
    "restricciones": {}
   },
   "ECONOMIA_PRESUPUESTO_AVISOS": {
    "db": "economia_presupuesto_avisos",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_CATEGORIA",
      "tipo": "texto"
     },
     {
      "nombre": "CATEGORIA",
      "tipo": "texto"
     },
     {
      "nombre": "TIPO",
      "tipo": "texto"
     },
     {
      "nombre": "ORIGEN",
      "tipo": "texto"
     },
     {
      "nombre": "PREVISTO",
      "tipo": "importe"
     },
     {
      "nombre": "REAL",
      "tipo": "importe"
     },
     {
      "nombre": "ANTERIOR",
      "tipo": "importe"
     },
     {
      "nombre": "ESPERADO",
      "tipo": "importe"
     },
     {
      "nombre": "NIVEL",
      "tipo": "numero"
     },
     {
      "nombre": "AVISO",
      "tipo": "texto"
     },
     {
      "nombre": "CONSEJO",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "ECONOMIA_IVA": {
    "db": "economia_iva",
    "clave": "TRIMESTRE",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "INICIO",
      "tipo": "fecha"
     },
     {
      "nombre": "TRIMESTRE",
      "tipo": "texto"
     },
     {
      "nombre": "PLAZO",
      "tipo": "fecha"
     },
     {
      "nombre": "IVA_COBRADO",
      "tipo": "importe"
     },
     {
      "nombre": "IVA_PAGADO",
      "tipo": "importe"
     },
     {
      "nombre": "RESULTADO",
      "tipo": "importe"
     },
     {
      "nombre": "INGRESOS_SIN_IVA",
      "tipo": "importe"
     },
     {
      "nombre": "IVA_SIN_FACTURA",
      "tipo": "importe"
     },
     {
      "nombre": "PAGADO_BANCO",
      "tipo": "importe"
     },
     {
      "nombre": "IDS_PAGO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_IVA",
      "tipo": "texto"
     },
     {
      "nombre": "BASE_303",
      "tipo": "importe"
     },
     {
      "nombre": "DEVENGADO_303",
      "tipo": "importe"
     },
     {
      "nombre": "DEDUCIBLE_303",
      "tipo": "importe"
     },
     {
      "nombre": "RESULTADO_303",
      "tipo": "importe"
     },
     {
      "nombre": "COMPENSADO_303",
      "tipo": "importe"
     },
     {
      "nombre": "A_INGRESAR_303",
      "tipo": "importe"
     },
     {
      "nombre": "FUENTE",
      "tipo": "texto"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "DOCUMENTOS",
      "tipo": "texto"
     },
     {
      "nombre": "DIFERENCIA_303",
      "tipo": "importe"
     },
     {
      "nombre": "ESTADO",
      "tipo": "texto"
     },
     {
      "nombre": "FALTAN",
      "tipo": "numero"
     },
     {
      "nombre": "COMPENSAR",
      "tipo": "numero"
     },
     {
      "nombre": "COMPENSAR_DE",
      "tipo": "texto"
     },
     {
      "nombre": "COMPENSAR_DEL",
      "tipo": "fecha"
     },
     {
      "nombre": "FINAL",
      "tipo": "numero"
     },
     {
      "nombre": "MANDADO",
      "tipo": "fecha"
     }
    ],
    "restricciones": {}
   },
   "ECONOMIA_RENTABILIDAD": {
    "db": "economia_rentabilidad",
    "clave": "ID_LIGA",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "DIA",
      "tipo": "texto"
     },
     {
      "nombre": "EQUIPOS",
      "tipo": "numero"
     },
     {
      "nombre": "PARTIDOS",
      "tipo": "numero"
     },
     {
      "nombre": "JUGADOS",
      "tipo": "numero"
     },
     {
      "nombre": "INGRESOS",
      "tipo": "importe"
     },
     {
      "nombre": "CAMPOS",
      "tipo": "importe"
     },
     {
      "nombre": "CAMPOS_COPA",
      "tipo": "importe"
     },
     {
      "nombre": "ARBITROS",
      "tipo": "importe"
     },
     {
      "nombre": "GESTION",
      "tipo": "importe"
     },
     {
      "nombre": "MARGEN",
      "tipo": "importe"
     },
     {
      "nombre": "MARGEN_EQUIPO",
      "tipo": "importe"
     },
     {
      "nombre": "OTROS",
      "tipo": "importe"
     },
     {
      "nombre": "GENERALES",
      "tipo": "importe"
     },
     {
      "nombre": "RESULTADO",
      "tipo": "importe"
     },
     {
      "nombre": "RESULTADO_EQUIPO",
      "tipo": "importe"
     },
     {
      "nombre": "MARGEN_PCT",
      "tipo": "numero"
     },
     {
      "nombre": "ORDEN",
      "tipo": "numero"
     },
     {
      "nombre": "ACABADA",
      "tipo": "booleano"
     },
     {
      "nombre": "SIN_PAGOS",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "STAFF_AUSENCIAS": {
    "db": "staff_ausencias",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_STAFF",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA_DESDE",
      "tipo": "fecha"
     },
     {
      "nombre": "FECHA_HASTA",
      "tipo": "fecha"
     }
    ],
    "restricciones": {}
   },
   "STAFF_CAJA": {
    "db": "staff_caja",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_MOVIMIENTO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_CUENTA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_STAFF",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha"
     },
     {
      "nombre": "CONCEPTO",
      "tipo": "texto"
     },
     {
      "nombre": "DE_A",
      "tipo": "texto"
     },
     {
      "nombre": "IMPORTE",
      "tipo": "importe"
     }
    ],
    "restricciones": {}
   },
   "STAFF_RESUMEN": {
    "db": "staff_resumen",
    "clave": "ID_STAFF",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID_STAFF",
      "tipo": "texto"
     },
     {
      "nombre": "APODO",
      "tipo": "texto"
     },
     {
      "nombre": "GANADO_ARBITRAJE",
      "tipo": "importe"
     },
     {
      "nombre": "PAGADO_ARBITRAJE",
      "tipo": "importe"
     },
     {
      "nombre": "GANADO_GESTION",
      "tipo": "importe"
     },
     {
      "nombre": "PAGADO_GESTION",
      "tipo": "importe"
     },
     {
      "nombre": "DEBE_ARBITRAJE",
      "tipo": "importe"
     },
     {
      "nombre": "DEBE_GESTION",
      "tipo": "importe"
     },
     {
      "nombre": "DEBE",
      "tipo": "importe"
     },
     {
      "nombre": "DE_MAS",
      "tipo": "importe"
     },
     {
      "nombre": "SIN_TARIFA",
      "tipo": "numero"
     },
     {
      "nombre": "ARBITRADOS",
      "tipo": "numero"
     },
     {
      "nombre": "GESTIONADOS",
      "tipo": "numero"
     },
     {
      "nombre": "ANTES_ARBITRAJE",
      "tipo": "importe"
     },
     {
      "nombre": "ANTES_GESTION",
      "tipo": "importe"
     },
     {
      "nombre": "ACTIVO",
      "tipo": "booleano"
     }
    ],
    "restricciones": {}
   },
   "STAFF_GANADO": {
    "db": "staff_ganado",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_STAFF",
      "tipo": "texto"
     },
     {
      "nombre": "CONCEPTO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_PARTIDO",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "PARTIDO_NUMERO",
      "tipo": "numero"
     },
     {
      "nombre": "IMPORTE",
      "tipo": "importe"
     },
     {
      "nombre": "CUENTA",
      "tipo": "booleano"
     }
    ],
    "restricciones": {}
   },
   "STAFF_PAGOS": {
    "db": "staff_pagos",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_STAFF",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha"
     },
     {
      "nombre": "CONCEPTO",
      "tipo": "texto"
     },
     {
      "nombre": "DE",
      "tipo": "texto"
     },
     {
      "nombre": "IMPORTE",
      "tipo": "importe"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "TEMPORADA_NIVELES": {
    "db": "temporada_niveles",
    "clave": "ID_INSCRIPCION_EQUIPO",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "NIVEL",
      "tipo": "numero"
     },
     {
      "nombre": "LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "PUESTO",
      "tipo": "numero"
     },
     {
      "nombre": "EQUIPOS",
      "tipo": "numero"
     }
    ],
    "restricciones": {}
   },
   "TEMPORADA_ESPERAN": {
    "db": "temporada_esperan",
    "clave": "GRUPO",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "GRUPO",
      "tipo": "texto"
     },
     {
      "nombre": "ESPERAN",
      "tipo": "numero"
     }
    ],
    "restricciones": {}
   },
   "TEMPORADA_AVISOS": {
    "db": "temporada_avisos",
    "clave": "ID_COMPETICION",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "GRUPO",
      "tipo": "texto"
     },
     {
      "nombre": "POR_AVISAR",
      "tipo": "numero"
     },
     {
      "nombre": "CON_SOLAS",
      "tipo": "booleano"
     },
     {
      "nombre": "AVISADAS",
      "tipo": "numero"
     },
     {
      "nombre": "AVISADAS_EL",
      "tipo": "fecha"
     },
     {
      "nombre": "ASUNTO",
      "tipo": "texto"
     },
     {
      "nombre": "TEXTO",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "TEMPORADA_CALENDARIOS_ANTERIORES": {
    "db": "temporada_calendarios_anteriores",
    "clave": "ID_LIGA",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID_LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "CAMBIADO",
      "tipo": "texto"
     },
     {
      "nombre": "PRIMERA",
      "tipo": "fecha"
     }
    ],
    "restricciones": {}
   },
   "EQUIPOS_LISTA": {
    "db": "equipos_lista",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "DIA",
      "tipo": "texto"
     },
     {
      "nombre": "NIVEL",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COLOR",
      "tipo": "texto"
     },
     {
      "nombre": "COLOR",
      "tipo": "texto"
     },
     {
      "nombre": "COLOR_HEX",
      "tipo": "texto"
     },
     {
      "nombre": "ESTADO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_CAPITANA",
      "tipo": "texto"
     },
     {
      "nombre": "CAPITANA",
      "tipo": "texto"
     },
     {
      "nombre": "CAPITANA_TELEFONO",
      "tipo": "texto"
     },
     {
      "nombre": "JUGADORAS",
      "tipo": "numero"
     },
     {
      "nombre": "MINIMO",
      "tipo": "numero"
     },
     {
      "nombre": "EDAD_MEDIA",
      "tipo": "numero"
     },
     {
      "nombre": "VETERANIA_MEDIA",
      "tipo": "numero"
     },
     {
      "nombre": "DISPONIBILIDAD",
      "tipo": "texto"
     },
     {
      "nombre": "COMENTARIOS",
      "tipo": "texto"
     },
     {
      "nombre": "ID_RESPONSABLE",
      "tipo": "texto"
     },
     {
      "nombre": "RESPONSABLE",
      "tipo": "texto"
     },
     {
      "nombre": "BUSCA_JUGADORAS",
      "tipo": "booleano"
     },
     {
      "nombre": "CUANTAS_BUSCA",
      "tipo": "numero"
     },
     {
      "nombre": "GRUPO_CREADO",
      "tipo": "booleano"
     },
     {
      "nombre": "EN_XPORTY",
      "tipo": "booleano"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "FOTOS",
      "tipo": "numero"
     },
     {
      "nombre": "DEBE",
      "tipo": "importe"
     },
     {
      "nombre": "DEBE_TEXTO",
      "tipo": "texto"
     },
     {
      "nombre": "AVISOS",
      "tipo": "numero"
     },
     {
      "nombre": "FECHA_INSCRIPCION",
      "tipo": "fecha"
     },
     {
      "nombre": "FACTURA_NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "FACTURA_NIF",
      "tipo": "texto"
     },
     {
      "nombre": "FACTURA_DIRECCION",
      "tipo": "texto"
     },
     {
      "nombre": "FACTURA_EMAIL",
      "tipo": "texto"
     },
     {
      "nombre": "ID_GESTOR",
      "tipo": "texto"
     },
     {
      "nombre": "GESTOR",
      "tipo": "texto"
     },
     {
      "nombre": "GESTOR_TELEFONO",
      "tipo": "texto"
     },
     {
      "nombre": "VENCIDO",
      "tipo": "numero"
     },
     {
      "nombre": "VIA",
      "tipo": "texto"
     },
     {
      "nombre": "A_QUIEN",
      "tipo": "texto"
     },
     {
      "nombre": "CAPITANA_MENOR",
      "tipo": "booleano"
     },
     {
      "nombre": "PERMISO_GRUPO",
      "tipo": "texto"
     },
     {
      "nombre": "PERMISO_NOTA",
      "tipo": "texto"
     },
     {
      "nombre": "CONTACTO_NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "CONTACTO_TELEFONO",
      "tipo": "texto"
     },
     {
      "nombre": "CONTACTO_EMAIL",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "LIGAS_RESUMEN_EQUIPOS": {
    "db": "ligas_resumen_equipos",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "DIA",
      "tipo": "texto"
     },
     {
      "nombre": "NIVEL",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "EQUIPOS",
      "tipo": "numero"
     },
     {
      "nombre": "JUGADORAS",
      "tipo": "numero"
     },
     {
      "nombre": "EDAD_MEDIA",
      "tipo": "numero"
     },
     {
      "nombre": "DEBEN",
      "tipo": "numero"
     },
     {
      "nombre": "ID_GESTOR",
      "tipo": "texto"
     },
     {
      "nombre": "GESTOR",
      "tipo": "texto"
     },
     {
      "nombre": "GESTOR_TELEFONO",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "JUGADORAS_LISTA": {
    "db": "jugadoras_lista",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_JUGADORA",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "DORSAL",
      "tipo": "texto"
     },
     {
      "nombre": "ESTADO",
      "tipo": "texto"
     },
     {
      "nombre": "TALLA",
      "tipo": "texto"
     },
     {
      "nombre": "EDAD",
      "tipo": "numero"
     },
     {
      "nombre": "FECHA_NACIMIENTO",
      "tipo": "fecha"
     },
     {
      "nombre": "TIPO_DOCUMENTO",
      "tipo": "texto"
     },
     {
      "nombre": "NUM_DOCUMENTO",
      "tipo": "texto"
     },
     {
      "nombre": "TELEFONO",
      "tipo": "texto"
     },
     {
      "nombre": "EMAIL",
      "tipo": "texto"
     },
     {
      "nombre": "IDIOMA",
      "tipo": "texto"
     },
     {
      "nombre": "TEMPORADAS",
      "tipo": "numero"
     },
     {
      "nombre": "DESDE",
      "tipo": "fecha"
     },
     {
      "nombre": "ACEPTA_NORMAS",
      "tipo": "booleano"
     },
     {
      "nombre": "ACEPTA_DATOS",
      "tipo": "booleano"
     },
     {
      "nombre": "ACEPTA_RESPONSABILIDAD",
      "tipo": "booleano"
     },
     {
      "nombre": "ACEPTA_DERECHOS_IMAGEN",
      "tipo": "booleano"
     },
     {
      "nombre": "TUTOR_AUTORIZA",
      "tipo": "booleano"
     },
     {
      "nombre": "TUTOR_FOTOS",
      "tipo": "booleano"
     },
     {
      "nombre": "PUBLICABLE",
      "tipo": "booleano"
     },
     {
      "nombre": "EN_XPORTY",
      "tipo": "booleano"
     },
     {
      "nombre": "EN_CONTACTOS_GOOGLE",
      "tipo": "booleano"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "PERSONALIZADA",
      "tipo": "booleano"
     },
     {
      "nombre": "ID_CAMISETA",
      "tipo": "texto"
     },
     {
      "nombre": "CAMISETA_ESTADO",
      "tipo": "texto"
     },
     {
      "nombre": "FOTOS",
      "tipo": "numero"
     },
     {
      "nombre": "AVISOS",
      "tipo": "numero"
     },
     {
      "nombre": "BUSCA_EQUIPO",
      "tipo": "booleano"
     },
     {
      "nombre": "NOMBRE_PILA",
      "tipo": "texto"
     },
     {
      "nombre": "APELLIDO_1",
      "tipo": "texto"
     },
     {
      "nombre": "APELLIDO_2",
      "tipo": "texto"
     },
     {
      "nombre": "INSTAGRAM",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "EQUIPOS_AVISOS": {
    "db": "equipos_avisos",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "TIPO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_JUGADORA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_JUGADORA",
      "tipo": "texto"
     },
     {
      "nombre": "TITULO",
      "tipo": "texto"
     },
     {
      "nombre": "DETALLE",
      "tipo": "texto"
     },
     {
      "nombre": "FIRMA",
      "tipo": "texto"
     },
     {
      "nombre": "DATOS",
      "tipo": "texto"
     },
     {
      "nombre": "ESTADO",
      "tipo": "texto"
     },
     {
      "nombre": "HASTA",
      "tipo": "fecha"
     }
    ],
    "restricciones": {}
   },
   "BUSCAN_EQUIPO": {
    "db": "buscan_equipo",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_JUGADORA",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "EDAD",
      "tipo": "numero"
     },
     {
      "nombre": "NIVEL",
      "tipo": "texto"
     },
     {
      "nombre": "DISPONIBILIDAD",
      "tipo": "texto"
     },
     {
      "nombre": "PORTERA",
      "tipo": "booleano"
     },
     {
      "nombre": "EN_BANCO",
      "tipo": "booleano"
     },
     {
      "nombre": "TELEFONO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha"
     },
     {
      "nombre": "EQUIPOS_INTERES",
      "tipo": "texto"
     },
     {
      "nombre": "INTERESA",
      "tipo": "texto"
     },
     {
      "nombre": "COMENTARIOS",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "POR_REVISAR": {
    "db": "por_revisar",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "TIPO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_REGISTRO",
      "tipo": "texto"
     },
     {
      "nombre": "TITULO",
      "tipo": "texto"
     },
     {
      "nombre": "DETALLE",
      "tipo": "texto"
     },
     {
      "nombre": "CANDIDATOS",
      "tipo": "texto"
     },
     {
      "nombre": "OPCIONES",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha"
     }
    ],
    "restricciones": {}
   },
   "FOTOS_SIN_VINCULAR": {
    "db": "fotos_sin_vincular",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ARCHIVO_URL",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE_ORIGINAL",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "MOTIVO",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha"
     },
     {
      "nombre": "SUGERIDAS",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "PERSONAS_TAREAS": {
    "db": "personas_tareas",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "APODO",
      "tipo": "texto"
     },
     {
      "nombre": "NIVEL",
      "tipo": "numero"
     },
     {
      "nombre": "PAPEL",
      "tipo": "texto"
     },
     {
      "nombre": "PUEDO_ASIGNAR",
      "tipo": "booleano"
     }
    ],
    "restricciones": {}
   },
   "TAREAS_ESPERAS": {
    "db": "tareas_esperas",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TAREA",
      "tipo": "texto"
     },
     {
      "nombre": "DEPENDE_DE",
      "tipo": "texto"
     },
     {
      "nombre": "ABIERTA",
      "tipo": "booleano"
     },
     {
      "nombre": "LA_VES",
      "tipo": "booleano"
     },
     {
      "nombre": "TITULO",
      "tipo": "texto"
     },
     {
      "nombre": "DE_QUIEN",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "COBROS_EQUIPOS": {
    "db": "cobros_equipos",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "ESTADO",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA_INSCRIPCION",
      "tipo": "fecha"
     },
     {
      "nombre": "SENAL",
      "tipo": "numero"
     },
     {
      "nombre": "INSCRIPCION",
      "tipo": "numero"
     },
     {
      "nombre": "DESCUENTO",
      "tipo": "numero"
     },
     {
      "nombre": "RESTO",
      "tipo": "numero"
     },
     {
      "nombre": "TIPO_IVA",
      "tipo": "texto"
     },
     {
      "nombre": "SIN_TARIFA",
      "tipo": "booleano"
     },
     {
      "nombre": "FALTA_IVA",
      "tipo": "booleano"
     },
     {
      "nombre": "CAMISETAS",
      "tipo": "numero"
     },
     {
      "nombre": "N_CAMISETAS",
      "tipo": "numero"
     },
     {
      "nombre": "SENAL_PAGADA",
      "tipo": "numero"
     },
     {
      "nombre": "INSCRIPCION_PAGADA",
      "tipo": "numero"
     },
     {
      "nombre": "CAMISETAS_PAGADAS",
      "tipo": "numero"
     },
     {
      "nombre": "DE_MAS",
      "tipo": "numero"
     },
     {
      "nombre": "A_CUENTA",
      "tipo": "numero"
     },
     {
      "nombre": "POR_DEVOLVER",
      "tipo": "numero"
     },
     {
      "nombre": "DEVUELTO",
      "tipo": "numero"
     },
     {
      "nombre": "DEBE",
      "tipo": "numero"
     },
     {
      "nombre": "VENCE_SENAL",
      "tipo": "fecha"
     },
     {
      "nombre": "VENCE_RESTO",
      "tipo": "fecha"
     },
     {
      "nombre": "AVISO_SENAL",
      "tipo": "fecha"
     },
     {
      "nombre": "RECORDATORIO_SENAL",
      "tipo": "fecha"
     },
     {
      "nombre": "SIN_SENAL",
      "tipo": "texto"
     },
     {
      "nombre": "SENAL_BAJA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_RESPONSABLE",
      "tipo": "texto"
     },
     {
      "nombre": "RESPONSABLE",
      "tipo": "texto"
     },
     {
      "nombre": "ID_CAPITANA",
      "tipo": "texto"
     },
     {
      "nombre": "CAPITANA",
      "tipo": "texto"
     },
     {
      "nombre": "CAPITANA_TELEFONO",
      "tipo": "texto"
     },
     {
      "nombre": "CAPITANA_EMAIL",
      "tipo": "texto"
     },
     {
      "nombre": "FACTURA_NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "FACTURA_NIF",
      "tipo": "texto"
     },
     {
      "nombre": "FACTURAS",
      "tipo": "texto"
     },
     {
      "nombre": "FACTURABLE",
      "tipo": "booleano"
     },
     {
      "nombre": "COBRO_BAJA",
      "tipo": "texto"
     },
     {
      "nombre": "BAJA_JUGADOS",
      "tipo": "numero"
     },
     {
      "nombre": "BAJA_PARTIDOS",
      "tipo": "numero"
     },
     {
      "nombre": "JUGADO",
      "tipo": "numero"
     },
     {
      "nombre": "PERDONADO",
      "tipo": "numero"
     },
     {
      "nombre": "ESPERA",
      "tipo": "booleano"
     },
     {
      "nombre": "SALE_DE_ESPERA",
      "tipo": "fecha"
     },
     {
      "nombre": "POR_RECTIFICAR",
      "tipo": "numero"
     },
     {
      "nombre": "COMPENSADO",
      "tipo": "numero"
     },
     {
      "nombre": "A_QUIEN",
      "tipo": "texto"
     },
     {
      "nombre": "CAPITANA_MENOR",
      "tipo": "booleano"
     }
    ],
    "restricciones": {}
   },
   "COBROS_PENDIENTES": {
    "db": "cobros_pendientes",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "DONDE",
      "tipo": "texto"
     },
     {
      "nombre": "ESTADO",
      "tipo": "texto"
     },
     {
      "nombre": "TIPO",
      "tipo": "texto"
     },
     {
      "nombre": "QUE",
      "tipo": "texto"
     },
     {
      "nombre": "IMPORTE",
      "tipo": "numero"
     },
     {
      "nombre": "VENCE",
      "tipo": "fecha"
     },
     {
      "nombre": "ID_COBRO",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "COBROS_LISTA": {
    "db": "cobros_lista",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "TIPO",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha"
     },
     {
      "nombre": "IMPORTE",
      "tipo": "numero"
     },
     {
      "nombre": "FORMA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_CUENTA",
      "tipo": "texto"
     },
     {
      "nombre": "CUENTA",
      "tipo": "texto"
     },
     {
      "nombre": "PARA",
      "tipo": "texto"
     },
     {
      "nombre": "DE_MAS",
      "tipo": "texto"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "ANULADO",
      "tipo": "fecha"
     },
     {
      "nombre": "MOTIVO_ANULADO",
      "tipo": "texto"
     },
     {
      "nombre": "PARTES",
      "tipo": "json"
     }
    ],
    "restricciones": {}
   },
   "COBROS_DESCUENTOS": {
    "db": "cobros_descuentos",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "IMPORTE",
      "tipo": "numero"
     },
     {
      "nombre": "IMPORTE_IVA",
      "tipo": "numero"
     },
     {
      "nombre": "MOTIVO",
      "tipo": "texto"
     },
     {
      "nombre": "QUIEN",
      "tipo": "texto"
     },
     {
      "nombre": "CUANDO",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "CAMISETAS_LISTA": {
    "db": "camisetas_lista",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_JUGADORA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_JUGADORA",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "CAPITANA",
      "tipo": "booleano"
     },
     {
      "nombre": "ID_MODELO",
      "tipo": "texto"
     },
     {
      "nombre": "MODELO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COLOR",
      "tipo": "texto"
     },
     {
      "nombre": "COLOR",
      "tipo": "texto"
     },
     {
      "nombre": "COLOR_HEX",
      "tipo": "texto"
     },
     {
      "nombre": "DORSAL",
      "tipo": "texto"
     },
     {
      "nombre": "TALLA",
      "tipo": "texto"
     },
     {
      "nombre": "ESTADO",
      "tipo": "texto"
     },
     {
      "nombre": "BAJA",
      "tipo": "booleano"
     },
     {
      "nombre": "QUE",
      "tipo": "texto"
     },
     {
      "nombre": "INCLUIDA",
      "tipo": "booleano"
     },
     {
      "nombre": "COBRAR",
      "tipo": "texto"
     },
     {
      "nombre": "PERSONALIZADA",
      "tipo": "booleano"
     },
     {
      "nombre": "PRECIO",
      "tipo": "importe"
     },
     {
      "nombre": "ID_PEDIDO",
      "tipo": "texto"
     },
     {
      "nombre": "PEDIDO_LLEGA",
      "tipo": "fecha"
     },
     {
      "nombre": "PEDIDO_LLEGADO",
      "tipo": "booleano"
     },
     {
      "nombre": "FECHA_ENTREGA",
      "tipo": "fecha"
     },
     {
      "nombre": "REPONE",
      "tipo": "texto"
     },
     {
      "nombre": "REPUESTA_POR",
      "tipo": "texto"
     },
     {
      "nombre": "DORSAL_INSCRIPCION",
      "tipo": "texto"
     },
     {
      "nombre": "TALLA_INSCRIPCION",
      "tipo": "texto"
     },
     {
      "nombre": "NO_COINCIDE",
      "tipo": "booleano"
     }
    ],
    "restricciones": {}
   },
   "CAMISETAS_EQUIPOS": {
    "db": "camisetas_equipos",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COLOR",
      "tipo": "texto"
     },
     {
      "nombre": "COLOR",
      "tipo": "texto"
     },
     {
      "nombre": "COLOR_HEX",
      "tipo": "texto"
     },
     {
      "nombre": "ESTADO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_MODELO",
      "tipo": "texto"
     },
     {
      "nombre": "MODELO",
      "tipo": "texto"
     },
     {
      "nombre": "JUGADORAS",
      "tipo": "numero"
     },
     {
      "nombre": "CAMISETAS",
      "tipo": "numero"
     },
     {
      "nombre": "POR_PEDIR",
      "tipo": "numero"
     },
     {
      "nombre": "PEDIDAS",
      "tipo": "numero"
     },
     {
      "nombre": "POR_PREPARAR",
      "tipo": "numero"
     },
     {
      "nombre": "PREPARADAS",
      "tipo": "numero"
     },
     {
      "nombre": "ENTREGADAS",
      "tipo": "numero"
     },
     {
      "nombre": "NO_APARECEN",
      "tipo": "numero"
     },
     {
      "nombre": "DEFECTUOSAS",
      "tipo": "numero"
     },
     {
      "nombre": "RECUPERAR",
      "tipo": "numero"
     },
     {
      "nombre": "QUITAR",
      "tipo": "numero"
     },
     {
      "nombre": "INCLUIDAS",
      "tipo": "numero"
     },
     {
      "nombre": "PERSONALIZADAS",
      "tipo": "numero"
     },
     {
      "nombre": "PRECIO",
      "tipo": "importe"
     },
     {
      "nombre": "PACK_LIBRES",
      "tipo": "texto"
     },
     {
      "nombre": "REPETIDOS",
      "tipo": "texto"
     },
     {
      "nombre": "PROX_PARTIDO",
      "tipo": "texto"
     },
     {
      "nombre": "PROX_FECHA",
      "tipo": "fecha"
     },
     {
      "nombre": "PROX_HORA",
      "tipo": "hora"
     },
     {
      "nombre": "PROX_CAMPO",
      "tipo": "texto"
     },
     {
      "nombre": "PROX_ARBITRO",
      "tipo": "texto"
     },
     {
      "nombre": "ULTIMO_PARTIDO",
      "tipo": "fecha"
     },
     {
      "nombre": "ID_CAPITANA",
      "tipo": "texto"
     },
     {
      "nombre": "CAPITANA",
      "tipo": "texto"
     },
     {
      "nombre": "CAPITANA_TELEFONO",
      "tipo": "texto"
     },
     {
      "nombre": "LLEGAN",
      "tipo": "fecha"
     },
     {
      "nombre": "VIA",
      "tipo": "texto"
     },
     {
      "nombre": "A_QUIEN",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "CAMISETAS_STOCK": {
    "db": "camisetas_stock",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_MODELO",
      "tipo": "texto"
     },
     {
      "nombre": "MODELO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COLOR",
      "tipo": "texto"
     },
     {
      "nombre": "COLOR",
      "tipo": "texto"
     },
     {
      "nombre": "COLOR_HEX",
      "tipo": "texto"
     },
     {
      "nombre": "DORSAL",
      "tipo": "texto"
     },
     {
      "nombre": "TALLA",
      "tipo": "texto"
     },
     {
      "nombre": "ENTRADAS",
      "tipo": "numero"
     },
     {
      "nombre": "SALIDAS",
      "tipo": "numero"
     },
     {
      "nombre": "AJUSTE",
      "tipo": "numero"
     },
     {
      "nombre": "LOCAL",
      "tipo": "numero"
     },
     {
      "nombre": "RESERVADAS",
      "tipo": "numero"
     },
     {
      "nombre": "LIBRES",
      "tipo": "numero"
     },
     {
      "nombre": "EN_CAMINO",
      "tipo": "numero"
     }
    ],
    "restricciones": {}
   },
   "CAMISETAS_PEDIDOS": {
    "db": "camisetas_pedidos",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_MODELO",
      "tipo": "texto"
     },
     {
      "nombre": "MODELO",
      "tipo": "texto"
     },
     {
      "nombre": "DISENO_URL",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_PROVEEDOR",
      "tipo": "texto"
     },
     {
      "nombre": "PROVEEDOR",
      "tipo": "texto"
     },
     {
      "nombre": "CONTACTO",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA_PEDIDO",
      "tipo": "fecha"
     },
     {
      "nombre": "FECHA_ESTIMADA",
      "tipo": "fecha"
     },
     {
      "nombre": "FECHA_RECIBIDO",
      "tipo": "fecha"
     },
     {
      "nombre": "CONFIRMADO",
      "tipo": "booleano"
     },
     {
      "nombre": "PASO",
      "tipo": "texto"
     },
     {
      "nombre": "CAMISETAS",
      "tipo": "numero"
     },
     {
      "nombre": "RECIBIDAS",
      "tipo": "numero"
     },
     {
      "nombre": "FALTAN",
      "tipo": "numero"
     },
     {
      "nombre": "JUGADORAS",
      "tipo": "numero"
     },
     {
      "nombre": "ID_FACTURA",
      "tipo": "texto"
     },
     {
      "nombre": "FACTURA_NUMERO",
      "tipo": "texto"
     },
     {
      "nombre": "FACTURA_URL",
      "tipo": "texto"
     },
     {
      "nombre": "FACTURA_ESTADO",
      "tipo": "texto"
     },
     {
      "nombre": "PAGADO",
      "tipo": "importe"
     },
     {
      "nombre": "PRECIO_CAMISETA",
      "tipo": "importe"
     },
     {
      "nombre": "TOTAL",
      "tipo": "importe"
     },
     {
      "nombre": "PEDIDOS_FACTURA",
      "tipo": "numero"
     },
     {
      "nombre": "ARCHIVO_URL",
      "tipo": "texto"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "CAMISETAS_PROVEEDORES": {
    "db": "camisetas_proveedores",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "CONTACTO",
      "tipo": "texto"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "MODELOS",
      "tipo": "texto"
     },
     {
      "nombre": "ULTIMO_PRECIO",
      "tipo": "importe"
     },
     {
      "nombre": "ULTIMO_PEDIDO",
      "tipo": "fecha"
     }
    ],
    "restricciones": {}
   },
   "CAMISETAS_MODELOS": {
    "db": "camisetas_modelos",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "PRENDA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_PROVEEDOR",
      "tipo": "texto"
     },
     {
      "nombre": "PROVEEDOR",
      "tipo": "texto"
     },
     {
      "nombre": "DISENO_URL",
      "tipo": "texto"
     },
     {
      "nombre": "PEDIDO_MINIMO",
      "tipo": "numero"
     },
     {
      "nombre": "DIAS_ENTREGA",
      "tipo": "numero"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "POR_PEDIR",
      "tipo": "numero"
     },
     {
      "nombre": "DEL_LOCAL",
      "tipo": "numero"
     },
     {
      "nombre": "EN_CAMINO",
      "tipo": "numero"
     },
     {
      "nombre": "LIBRES",
      "tipo": "numero"
     },
     {
      "nombre": "PRIMERA_JORNADA",
      "tipo": "fecha"
     },
     {
      "nombre": "PEDIR_ANTES",
      "tipo": "fecha"
     },
     {
      "nombre": "AVISO",
      "tipo": "texto"
     },
     {
      "nombre": "COMPETICIONES",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "CAMISETAS_COMPETICIONES": {
    "db": "camisetas_competiciones",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "TIPO",
      "tipo": "texto"
     },
     {
      "nombre": "INCLUIDA",
      "tipo": "booleano"
     },
     {
      "nombre": "FECHA_INICIO",
      "tipo": "fecha"
     },
     {
      "nombre": "FECHA_FIN",
      "tipo": "fecha"
     },
     {
      "nombre": "ID_MODELO_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "ID_MODELO",
      "tipo": "texto"
     },
     {
      "nombre": "MODELO",
      "tipo": "texto"
     },
     {
      "nombre": "POR_JUGADORA",
      "tipo": "numero"
     },
     {
      "nombre": "PACK",
      "tipo": "texto"
     },
     {
      "nombre": "PACK_N",
      "tipo": "numero"
     },
     {
      "nombre": "EQUIPOS",
      "tipo": "numero"
     },
     {
      "nombre": "CAMISETAS",
      "tipo": "numero"
     },
     {
      "nombre": "INCLUIDAS",
      "tipo": "numero"
     },
     {
      "nombre": "PERSONALIZADAS",
      "tipo": "numero"
     },
     {
      "nombre": "PRECIO",
      "tipo": "importe"
     },
     {
      "nombre": "COBRO",
      "tipo": "importe"
     },
     {
      "nombre": "DESDE",
      "tipo": "fecha"
     },
     {
      "nombre": "ID_MODELO_ANTES",
      "tipo": "texto"
     },
     {
      "nombre": "MODELO_ANTES",
      "tipo": "texto"
     },
     {
      "nombre": "CAMISETAS_ANTES",
      "tipo": "numero"
     },
     {
      "nombre": "ID_MODELO_SIGUIENTE",
      "tipo": "texto"
     },
     {
      "nombre": "MODELO_SIGUIENTE",
      "tipo": "texto"
     },
     {
      "nombre": "DESDE_SIGUIENTE",
      "tipo": "fecha"
     },
     {
      "nombre": "FIJAS",
      "tipo": "numero"
     },
     {
      "nombre": "POR_PEDIR",
      "tipo": "numero"
     },
     {
      "nombre": "PEDIDAS",
      "tipo": "numero"
     },
     {
      "nombre": "POR_PREPARAR",
      "tipo": "numero"
     },
     {
      "nombre": "PREPARADAS",
      "tipo": "numero"
     },
     {
      "nombre": "ENTREGADAS",
      "tipo": "numero"
     }
    ],
    "restricciones": {}
   },
   "CAMISETAS_AVISOS": {
    "db": "camisetas_avisos",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "TIPO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_PEDIDO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_MODELO",
      "tipo": "texto"
     },
     {
      "nombre": "TITULO",
      "tipo": "texto"
     },
     {
      "nombre": "DETALLE",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha"
     },
     {
      "nombre": "N",
      "tipo": "numero"
     }
    ],
    "restricciones": {}
   },
   "CAMISETAS_PARTIDO": {
    "db": "camisetas_partido",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_PARTIDO",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha"
     },
     {
      "nombre": "HORA",
      "tipo": "hora"
     },
     {
      "nombre": "CAMPO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "RIVAL",
      "tipo": "texto"
     },
     {
      "nombre": "ES_LOCAL",
      "tipo": "booleano"
     },
     {
      "nombre": "ID_ARBITRO",
      "tipo": "texto"
     },
     {
      "nombre": "ARBITRO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_CAMISETA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_JUGADORA",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "DORSAL",
      "tipo": "texto"
     },
     {
      "nombre": "TALLA",
      "tipo": "texto"
     },
     {
      "nombre": "ESTADO",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA_ENTREGA",
      "tipo": "fecha"
     },
     {
      "nombre": "COLOR",
      "tipo": "texto"
     },
     {
      "nombre": "COLOR_HEX",
      "tipo": "texto"
     },
     {
      "nombre": "ID_MODELO",
      "tipo": "texto"
     },
     {
      "nombre": "ESTAMPADO",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "KOPA_CONJUNTA": {
    "db": "kopa_conjunta",
    "clave": "ID_INSCRIPCION_EQUIPO",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "PUESTO",
      "tipo": "numero"
     },
     {
      "nombre": "PJ",
      "tipo": "numero"
     },
     {
      "nombre": "PTS",
      "tipo": "numero"
     },
     {
      "nombre": "DG",
      "tipo": "numero"
     },
     {
      "nombre": "GF",
      "tipo": "numero"
     },
     {
      "nombre": "GC",
      "tipo": "numero"
     },
     {
      "nombre": "POR_JUGAR",
      "tipo": "numero"
     },
     {
      "nombre": "BAJA",
      "tipo": "booleano"
     },
     {
      "nombre": "PTS_PARTIDO",
      "tipo": "numero"
     },
     {
      "nombre": "DG_PARTIDO",
      "tipo": "numero"
     },
     {
      "nombre": "GF_PARTIDO",
      "tipo": "numero"
     },
     {
      "nombre": "ORDEN",
      "tipo": "numero"
     },
     {
      "nombre": "EMPATE",
      "tipo": "booleano"
     },
     {
      "nombre": "CATEGORIA",
      "tipo": "texto"
     },
     {
      "nombre": "DIA_SEMANA",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   },
   "PREMIOS_DETALLE": {
    "db": "premios_detalle",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "FIN_COMPETICION",
      "tipo": "fecha"
     },
     {
      "nombre": "ID_LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "LIGA",
      "tipo": "texto"
     },
     {
      "nombre": "FASE",
      "tipo": "texto"
     },
     {
      "nombre": "PUESTO",
      "tipo": "numero"
     },
     {
      "nombre": "PARA",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "QUE",
      "tipo": "texto"
     },
     {
      "nombre": "COSTE",
      "tipo": "importe"
     },
     {
      "nombre": "ID_INSCRIPCION_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_INSCRIPCION_JUGADORA",
      "tipo": "texto"
     },
     {
      "nombre": "EQUIPO_GANADORA",
      "tipo": "texto"
     },
     {
      "nombre": "GANADORA",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA_ENTREGA",
      "tipo": "fecha"
     },
     {
      "nombre": "PROPUESTA_EQUIPO",
      "tipo": "texto"
     },
     {
      "nombre": "PROPUESTA_JUGADORA",
      "tipo": "texto"
     },
     {
      "nombre": "PROPUESTA",
      "tipo": "texto"
     },
     {
      "nombre": "POR_QUE",
      "tipo": "texto"
     },
     {
      "nombre": "ESTADO",
      "tipo": "texto"
     },
     {
      "nombre": "TARDE",
      "tipo": "booleano"
     }
    ],
    "restricciones": {}
   },
   "ECONOMIA_PREMIOS": {
    "db": "economia_premios",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_COMPETICION",
      "tipo": "texto"
     },
     {
      "nombre": "ID_CATEGORIA",
      "tipo": "texto"
     },
     {
      "nombre": "PREMIOS",
      "tipo": "numero"
     },
     {
      "nombre": "ENTREGADOS",
      "tipo": "numero"
     },
     {
      "nombre": "SIN_COSTE",
      "tipo": "numero"
     },
     {
      "nombre": "COSTE",
      "tipo": "importe"
     },
     {
      "nombre": "COSTE_ENTREGADOS",
      "tipo": "importe"
     },
     {
      "nombre": "PRESUPUESTO",
      "tipo": "importe"
     },
     {
      "nombre": "GASTADO",
      "tipo": "importe"
     }
    ],
    "restricciones": {}
   },
   "CATEGORIAS_USO": {
    "db": "categorias_uso",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "ID_CATEGORIA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TEMPORADA",
      "tipo": "texto"
     },
     {
      "nombre": "MOVIMIENTOS",
      "tipo": "numero"
     },
     {
      "nombre": "TODOS",
      "tipo": "numero"
     },
     {
      "nombre": "BASE",
      "tipo": "importe"
     }
    ],
    "restricciones": {}
   },
   "CAMISETAS_DISENOS": {
    "db": "camisetas_disenos",
    "clave": "ID",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "DISENO",
      "tipo": "texto"
     },
     {
      "nombre": "COMPETICIONES",
      "tipo": "texto"
     }
    ],
    "restricciones": {}
   }
  }
 }
};
