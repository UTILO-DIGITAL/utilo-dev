/* T0386 · Generado por node herramientas/montar.js utilo/plataforma --web desde clientes/utilo/plataforma/config.json: no se edita a mano. Lo lee nucleo/acceso-supabase.js. */
window.NUCLEO_MONTAJE = {
 "negocio": "Utilo",
 "nombreApp": "Utilo",
 "zona": "Europe/Madrid",
 "perfiles": [
  "admin",
  "responsable",
  "colaborador",
  "lector"
 ],
 "secciones": [
  {
   "id": "PARAMI",
   "modulo": "parami",
   "titulo": "Para mí",
   "icono": "<path d=\"M4 13h4l2 3h4l2-3h4\"/><path d=\"M6.5 5h11L20 13v6H4v-6z\"/>",
   "web": "utilo/secciones/parami.js",
   "version": "17395f7c21",
   "perfiles": "todos",
   "config": {},
   "api": [
    "responder",
    "revisar_luego",
    "personas_gestion",
    "incidencias",
    "incidencia_cerrar",
    "pedir_cambios",
    "mirar_maqueta",
    "mover_tarea",
    "aplazar_otra_vez",
    "github_estado",
    "crear_tarea",
    "mover_entrega"
   ],
   "servidor": [
    "aprobar",
    "acciones",
    "tanda"
   ]
  },
  {
   "id": "TABLERO",
   "modulo": "tablero",
   "titulo": "Tareas",
   "icono": "<rect x=\"3\" y=\"4\" width=\"5\" height=\"16\" rx=\"1\"/><rect x=\"10\" y=\"4\" width=\"5\" height=\"11\" rx=\"1\"/><rect x=\"17\" y=\"4\" width=\"4\" height=\"7\" rx=\"1\"/>",
   "web": "utilo/secciones/tablero.js",
   "version": "11d0993359",
   "perfiles": "todos",
   "config": {
    "VISTA": "ocho",
    "DIAS_CERRADAS": 30
   },
   "api": [
    "mover_tarea",
    "anotar",
    "personas_gestion",
    "ordenar_tareas",
    "responder",
    "pedir_cambios",
    "revisar_luego",
    "aplazar_otra_vez",
    "github_estado"
   ],
   "servidor": [
    "lanzar_autonomo",
    "aprobar",
    "acciones"
   ]
  },
  {
   "id": "ENTREGAS",
   "modulo": "entregas",
   "titulo": "Entregas",
   "icono": "<path d=\"M3 7l9-4 9 4-9 4-9-4z\"/><path d=\"M3 7v10l9 4 9-4V7\"/><path d=\"M12 11v10\"/>",
   "web": "utilo/secciones/entregas.js",
   "version": "731ab8634d",
   "perfiles": "todos",
   "config": {
    "VISTA": "Mapa",
    "VER": "En marcha"
   },
   "api": [
    "crear_entrega",
    "cambiar_entrega",
    "mover_entrega",
    "cambiar_tarea"
   ]
  },
  {
   "id": "BANDEJA",
   "modulo": "bandeja",
   "titulo": "Bandeja",
   "icono": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M3 7l9 6 9-6\"/>",
   "web": "utilo/secciones/bandeja.js",
   "version": "f35c6a65c2",
   "perfiles": [
    "admin",
    "responsable",
    "colaborador"
   ],
   "config": {},
   "api": [
    "responder_solicitud",
    "descartar_solicitud",
    "solicitud_a_tarea",
    "reabrir_solicitud",
    "marcar_visto",
    "personas_gestion"
   ],
   "cifra": {
    "tabla": "BANDEJA",
    "donde": {
     "POR_ATENDER": true,
     "PUEDO_DECIDIR": true
    },
    "directo": [
     "solicitudes"
    ],
    "que": "por atender"
   }
  },
  {
   "id": "AVANCE",
   "modulo": "avance",
   "titulo": "Avance",
   "icono": "<path d=\"M3 17l6-6 4 4 8-8\"/><path d=\"M15 7h6v6\"/>",
   "web": "utilo/secciones/avance.js",
   "version": "0303e736be",
   "perfiles": "todos",
   "config": {
    "DIAS": 60
   },
   "api": [
    "avance"
   ]
  },
  {
   "id": "COMERCIAL",
   "modulo": "comercial",
   "titulo": "Comercial",
   "icono": "<path d=\"M3 5h18l-7 8v6l-4 2v-8z\"/>",
   "web": "utilo/secciones/comercial.js",
   "version": "8fa8a573f9",
   "perfiles": [
    "admin",
    "responsable",
    "colaborador"
   ],
   "config": {},
   "api": [
    "personas_gestion"
   ]
  },
  {
   "id": "USO",
   "modulo": "uso",
   "titulo": "Uso",
   "icono": "<path d=\"M4 20V10\"/><path d=\"M10 20V4\"/><path d=\"M16 20v-7\"/><path d=\"M22 20H2\"/>",
   "web": "utilo/secciones/uso.js",
   "version": "28cbe066a9",
   "perfiles": [
    "admin",
    "responsable"
   ],
   "config": {
    "SECCIONES": {
     "telas": [
      "Hoy",
      "Marcas",
      "Mis telas",
      "Hacer oferta",
      "Catálogo",
      "Historial",
      "Proveedores",
      "Ferias",
      "Documentos",
      "Referentes",
      "Pedidos",
      "Economía",
      "Ajustes"
     ],
     "konamigas": [
      "Hoy",
      "Tareas",
      "Equipos",
      "Camisetas",
      "Ligas",
      "Economía",
      "Temporada",
      "Ajustes",
      "La web"
     ]
    }
   },
   "api": [
    "uso_apps",
    "uso_de"
   ]
  },
  {
   "id": "LECCIONES",
   "modulo": "lecciones",
   "titulo": "Lecciones",
   "icono": "<path d=\"M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2.5z\"/><path d=\"M9 7h6\"/><path d=\"M9 11h4\"/>",
   "web": "utilo/secciones/lecciones.js",
   "version": "7da2ce1af0",
   "perfiles": [
    "admin"
   ],
   "config": {},
   "api": [
    "lecciones"
   ]
  },
  {
   "id": "ECONOMIA",
   "modulo": "economia_utilo",
   "titulo": "Economía",
   "icono": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M15.5 8.6a4 4 0 1 0 0 6.8M7.5 10.5h6M7.5 13.5h6\"/>",
   "web": "nucleo/secciones/economia.js",
   "version": "bdb4e4aa41",
   "perfiles": [
    "admin"
   ],
   "config": {
    "PERIODO": "",
    "NOMBRE_PERIODO": "Año",
    "DESGLOSE": "",
    "NOMBRE_DESGLOSE": "",
    "NOMBRE_VENTA": "",
    "PIDE_CONTRAPARTE": "No",
    "IVA_NO_RECUPERABLE": "Sí",
    "ALTA_CONTRAPARTE": [
     "Herramienta",
     "Cliente",
     "Proveedor",
     "Gestoría",
     "Otro"
    ],
    "SERIE_EMITIDAS": "FE.",
    "SERIE_RECTIFICATIVAS": "FR.",
    "REPARTO": "",
    "PREPARA_PRESUPUESTO": "",
    "MEDIDAS": {},
    "PESTANAS": "RESUMEN, SUSCRIPCIONES, MOVIMIENTOS, PENDIENTE, FACTURAS, CAJA, PRESUPUESTO, GESTORIA",
    "AYUDA": "",
    "FACTURA_LINEAS": "Sí",
    "FACTURA_PDF": "No",
    "GESTORIA_CORREO": "No",
    "FACTURA_EMISOR": {},
    "FACTURA_PAGO": "",
    "FACTURA_PIE": "",
    "ARTICULOS": {},
    "VENTAS": "",
    "SUSCRIPCIONES": "SUSCRIPCIONES",
    "MARGEN_MINIMO": "",
    "CUENTAS_PERSONALES": "Personal",
    "CUENTAS_CAPITAL": "Capital",
    "CLIENTES": {},
    "FACTURA_LOGO": "",
    "TICKETS_CARPETA": "",
    "LINEAS_VENTA": "No",
    "ANTICIPO_MARCA": {},
    "FACTURAR": "",
    "VIENE_DE": {},
    "MONEDAS": {
     "$": {
      "nombre": "dólares",
      "aproximado": 1.16
     }
    },
    "FACTURA_CARPETA": ""
   },
   "api": [],
   "cubos": [
    "tickets"
   ]
  }
 ],
 "perfilEnMenu": false,
 "supabase": {
  "prod": {
   "url": "https://vguojgqeoaaowktbagbm.supabase.co",
   "clave": "sb_publishable_It-DNlk9IELXRCEEjH3DOg_PaQ9r0J4",
   "nombre": "utilo"
  },
  "dev": {
   "url": "https://wpjcdszlkzxbmqkqyjsn.supabase.co",
   "clave": "sb_publishable_bKp5qCd6Gk5NaToFOz0Wig_dKxkLaKV",
   "nombre": "utilo-dev"
  }
 },
 "avisos": {
  "prod": "BHp2TxwWY_cf6BApFlnLVEwrXViN5kk9qwkIxVy5Yqkb1e70nVJLRyEOWrO9M7EETy-JSkRJubJA9xIxrwKS8Qw",
  "dev": "BKK7UkLS5LCg5hNvyTuKR0Sbdwentx7D5csANbABkx17N46j1F3Iqn_KjJQmS2h9kHJvN0_eiiyq7OMIsngdk5I",
  "local": "BJIfdofliPutdZdi__uArZkrZuoDUOb1nQXmW6ggslA7SUouH6vlFmG3J4VeOFdQyu_vpHnmTi49Ief8dxQUEX8"
 },
 "directo": {
  "movimientos": "MOVIMIENTOS",
  "suscripciones": "SUSCRIPCIONES",
  "categorias": "CATEGORIAS",
  "cuentas": "CUENTAS",
  "contrapartes": "CONTRAPARTES",
  "facturas": "FACTURAS",
  "factura_lineas": "FACTURA_LINEAS",
  "empresa": "EMPRESA",
  "presupuestos": "PRESUPUESTOS",
  "iniciativas": [
   "INICIATIVAS",
   "TABLERO"
  ],
  "empleados": [
   "EMPLEADOS",
   "TABLERO"
  ],
  "entregas": [
   "ENTREGAS",
   "TABLERO"
  ],
  "tareas": [
   "TAREAS",
   "TABLERO",
   "BANDEJA"
  ],
  "dependencias": [
   "DEPENDENCIAS",
   "TABLERO"
  ],
  "bitacora": [
   "BITACORA",
   "TABLERO"
  ],
  "mensajes": "MENSAJES",
  "servicios": "SERVICIOS",
  "negocios": "NEGOCIOS",
  "contactos": "CONTACTOS",
  "propuestas": "PROPUESTAS",
  "solicitudes": [
   "BANDEJA"
  ]
 },
 "alSalir": {
  "copias": [
   "pm_*_gente",
   "bj_*_gente",
   "cm_*_gente",
   "tb_*_gente"
  ],
  "todo": [
   "pm_*_tanda"
  ]
 },
 "esquema": {
  "zona": "Europe/Madrid",
  "tablas": {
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
      "nombre": "ID_FACTURA",
      "tipo": "ref",
      "ref": "FACTURAS"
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
      "nombre": "RETENCION",
      "tipo": "lista",
      "valores": [
       "0%",
       "7%",
       "15%"
      ]
     },
     {
      "nombre": "ID_SUSCRIPCION",
      "tipo": "ref",
      "ref": "SUSCRIPCIONES"
     },
     {
      "nombre": "IVA_NO_RECUPERABLE",
      "tipo": "booleano"
     },
     {
      "nombre": "ID_DEVUELVE",
      "tipo": "ref",
      "ref": "MOVIMIENTOS"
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
     "movimientos_id_factura_fkey": [
      "ID_FACTURA"
     ],
     "movimientos_retencion_valores": [
      "RETENCION"
     ],
     "movimientos_id_suscripcion_fkey": [
      "ID_SUSCRIPCION"
     ],
     "movimientos_id_devuelve_fkey": [
      "ID_DEVUELVE"
     ]
    }
   },
   "SUSCRIPCIONES": {
    "db": "suscripciones",
    "clave": "ID",
    "prefijo": "SUS",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "SERVICIO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "PARA_QUE",
      "tipo": "texto"
     },
     {
      "nombre": "COBRO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Cada mes",
       "Cada año",
       "Según uso"
      ]
     },
     {
      "nombre": "MONEDA",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "€",
       "$"
      ]
     },
     {
      "nombre": "IMPORTE",
      "tipo": "importe"
     },
     {
      "nombre": "TOPE",
      "tipo": "importe"
     },
     {
      "nombre": "USO",
      "tipo": "importe"
     },
     {
      "nombre": "USO_FECHA",
      "tipo": "fecha"
     },
     {
      "nombre": "PROXIMO_COBRO",
      "tipo": "fecha"
     },
     {
      "nombre": "ID_CONTRAPARTE",
      "tipo": "ref",
      "ref": "CONTRAPARTES"
     },
     {
      "nombre": "ID_CATEGORIA",
      "tipo": "ref",
      "ref": "CATEGORIAS"
     },
     {
      "nombre": "ID_CUENTA",
      "tipo": "ref",
      "ref": "CUENTAS"
     },
     {
      "nombre": "BAJA",
      "tipo": "fecha"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "suscripciones_pkey": [
      "ID"
     ],
     "suscripciones_id_formato": [
      "ID"
     ],
     "suscripciones_cobro_valores": [
      "COBRO"
     ],
     "suscripciones_moneda_valores": [
      "MONEDA"
     ],
     "suscripciones_id_contraparte_fkey": [
      "ID_CONTRAPARTE"
     ],
     "suscripciones_id_categoria_fkey": [
      "ID_CATEGORIA"
     ],
     "suscripciones_id_cuenta_fkey": [
      "ID_CUENTA"
     ],
     "suscripciones_servicio_key": [
      "SERVICIO"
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
       "Personal",
       "Capital"
      ]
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
     "cuentas_nombre_key": [
      "NOMBRE"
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
       "Cliente",
       "Proveedor",
       "Gestoría",
       "Herramienta",
       "Otro"
      ]
     },
     {
      "nombre": "CONTACTO",
      "tipo": "texto"
     },
     {
      "nombre": "NIF",
      "tipo": "texto"
     },
     {
      "nombre": "DIRECCION",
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
      "nombre": "LOG",
      "tipo": "log"
     },
     {
      "nombre": "RETENCION",
      "tipo": "lista",
      "valores": [
       "0%",
       "7%",
       "15%"
      ]
     },
     {
      "nombre": "CLASE",
      "tipo": "lista",
      "valores": [
       "Anticipo",
       "Rectificativa"
      ]
     },
     {
      "nombre": "RECTIFICA",
      "tipo": "texto"
     },
     {
      "nombre": "CAUSA",
      "tipo": "texto"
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
     "facturas_estado_valores": [
      "ESTADO"
     ],
     "facturas_retencion_valores": [
      "RETENCION"
     ],
     "facturas_clase_valores": [
      "CLASE"
     ],
     "facturas_tipo_numero_key": [
      "TIPO",
      "NUMERO"
     ]
    }
   },
   "FACTURA_LINEAS": {
    "db": "factura_lineas",
    "clave": "ID",
    "prefijo": "LIN",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_FACTURA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "FACTURAS"
     },
     {
      "nombre": "CONCEPTO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "DETALLE",
      "tipo": "texto"
     },
     {
      "nombre": "CANTIDAD",
      "tipo": "numero"
     },
     {
      "nombre": "UNIDAD",
      "tipo": "texto"
     },
     {
      "nombre": "PRECIO",
      "tipo": "importe",
      "obligatoria": true
     },
     {
      "nombre": "IVA_INCLUIDO",
      "tipo": "booleano"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "factura_lineas_pkey": [
      "ID"
     ],
     "factura_lineas_id_formato": [
      "ID"
     ],
     "factura_lineas_id_factura_fkey": [
      "ID_FACTURA"
     ]
    }
   },
   "EMPRESA": {
    "db": "empresa",
    "clave": "ID",
    "prefijo": "EMP",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "NIF",
      "tipo": "texto"
     },
     {
      "nombre": "DIRECCION",
      "tipo": "texto"
     },
     {
      "nombre": "EMAIL",
      "tipo": "texto"
     },
     {
      "nombre": "TELEFONO",
      "tipo": "texto"
     },
     {
      "nombre": "WEB",
      "tipo": "texto"
     },
     {
      "nombre": "FORMA_PAGO",
      "tipo": "texto"
     },
     {
      "nombre": "PIE",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     },
     {
      "nombre": "IBAN",
      "tipo": "texto"
     }
    ],
    "restricciones": {
     "empresa_pkey": [
      "ID"
     ],
     "empresa_id_formato": [
      "ID"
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
     "presupuestos_id_categoria_fkey": [
      "ID_CATEGORIA"
     ]
    }
   },
   "INICIATIVAS": {
    "db": "iniciativas",
    "clave": "ID",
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
      "nombre": "INICIAL",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "ESTADO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Activa",
       "Aparcada",
       "Cerrada"
      ]
     },
     {
      "nombre": "REVISAR_EL",
      "tipo": "fecha"
     },
     {
      "nombre": "DESCRIPCION",
      "tipo": "texto"
     }
    ],
    "restricciones": {
     "iniciativas_pkey": [
      "ID"
     ],
     "iniciativas_estado_valores": [
      "ESTADO"
     ],
     "iniciativas_nombre_key": [
      "NOMBRE"
     ],
     "iniciativas_inicial_key": [
      "INICIAL"
     ]
    }
   },
   "EMPLEADOS": {
    "db": "empleados",
    "clave": "ID",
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
      "nombre": "DEPARTAMENTO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Coordinación",
       "Comercial y marca",
       "Producto y desarrollo",
       "Legal y administración",
       "Control"
      ]
     },
     {
      "nombre": "ENCARGO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "DOCUMENTO",
      "tipo": "texto"
     },
     {
      "nombre": "MODELO",
      "tipo": "texto"
     },
     {
      "nombre": "FICHA",
      "tipo": "texto"
     },
     {
      "nombre": "ACTIVO",
      "tipo": "booleano"
     }
    ],
    "restricciones": {
     "empleados_pkey": [
      "ID"
     ],
     "empleados_departamento_valores": [
      "DEPARTAMENTO"
     ],
     "empleados_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "ENTREGAS": {
    "db": "entregas",
    "clave": "ID",
    "prefijo": "E",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "INICIATIVA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "INICIATIVAS"
     },
     {
      "nombre": "NUMERO",
      "tipo": "numero",
      "obligatoria": true
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "ESTADO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Planificada",
       "En curso",
       "Entregada",
       "Aplazada",
       "Descartada"
      ]
     },
     {
      "nombre": "FECHA_INICIO",
      "tipo": "fecha"
     },
     {
      "nombre": "FECHA_PREVISTA",
      "tipo": "fecha"
     },
     {
      "nombre": "FECHA_ENTREGA",
      "tipo": "fecha"
     },
     {
      "nombre": "QUE_INCLUYE",
      "tipo": "texto"
     },
     {
      "nombre": "CRITERIO",
      "tipo": "texto"
     },
     {
      "nombre": "RESUMEN",
      "tipo": "texto"
     }
    ],
    "restricciones": {
     "entregas_pkey": [
      "ID"
     ],
     "entregas_id_formato": [
      "ID"
     ],
     "entregas_iniciativa_fkey": [
      "INICIATIVA"
     ],
     "entregas_estado_valores": [
      "ESTADO"
     ],
     "entregas_iniciativa_numero_key": [
      "INICIATIVA",
      "NUMERO"
     ]
    }
   },
   "TAREAS": {
    "db": "tareas",
    "clave": "ID",
    "prefijo": "T",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "INICIATIVA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "INICIATIVAS"
     },
     {
      "nombre": "EPICA",
      "tipo": "texto"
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
      "nombre": "ESTADO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Esperando",
       "En cola",
       "En curso",
       "Maqueta para ver",
       "Necesita tu respuesta",
       "Bloqueada",
       "Para revisar",
       "Aprobada",
       "Entregada",
       "Aplazada",
       "Descartada"
      ]
     },
     {
      "nombre": "FASE",
      "tipo": "lista",
      "valores": [
       "Comprobando",
       "Haciendo",
       "Revisores",
       "Corrigiendo",
       "Cerrando"
      ]
     },
     {
      "nombre": "ASIGNADO",
      "tipo": "persona",
      "obligatoria": true
     },
     {
      "nombre": "PIDE",
      "tipo": "persona",
      "obligatoria": true
     },
     {
      "nombre": "REVISA",
      "tipo": "persona",
      "obligatoria": true
     },
     {
      "nombre": "EMPLEADO",
      "tipo": "ref",
      "ref": "EMPLEADOS"
     },
     {
      "nombre": "ENTREGA",
      "tipo": "ref",
      "ref": "ENTREGAS"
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
      "nombre": "REVISAR_EL",
      "tipo": "fecha"
     },
     {
      "nombre": "REVISAR_LUEGO",
      "tipo": "fecha"
     },
     {
      "nombre": "REVISAR_LUEGO_POR",
      "tipo": "texto"
     },
     {
      "nombre": "MOTIVO_BLOQUEO",
      "tipo": "lista",
      "valores": [
       "Falta material del cliente",
       "Falta un acceso",
       "Problema técnico",
       "Un tercero"
      ]
     },
     {
      "nombre": "PREGUNTA",
      "tipo": "texto"
     },
     {
      "nombre": "MOTIVO",
      "tipo": "texto"
     },
     {
      "nombre": "CAMBIOS_PEDIDOS",
      "tipo": "fecha_hora"
     },
     {
      "nombre": "COMPROBAR",
      "tipo": "lista",
      "valores": [
       "Nada",
       "DEV",
       "Producción"
      ]
     },
     {
      "nombre": "QUE_MIRAR",
      "tipo": "texto"
     },
     {
      "nombre": "MAQUETA",
      "tipo": "texto"
     },
     {
      "nombre": "VER_EN_DEV",
      "tipo": "texto"
     },
     {
      "nombre": "PUBLICAR",
      "tipo": "booleano"
     },
     {
      "nombre": "POR_PUBLICAR",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA_CIERRE",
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
      "nombre": "HERRAMIENTA",
      "tipo": "lista",
      "valores": [
       "Chat",
       "Cowork",
       "Claude Code"
      ]
     },
     {
      "nombre": "ZONA",
      "tipo": "texto"
     },
     {
      "nombre": "AUTONOMA",
      "tipo": "booleano"
     },
     {
      "nombre": "MODELO",
      "tipo": "lista",
      "valores": [
       "pequeño",
       "mediano",
       "grande"
      ]
     },
     {
      "nombre": "CREADA",
      "tipo": "fecha_hora",
      "obligatoria": true
     },
     {
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "tareas_pkey": [
      "ID"
     ],
     "tareas_id_formato": [
      "ID"
     ],
     "tareas_iniciativa_fkey": [
      "INICIATIVA"
     ],
     "tareas_p_valores": [
      "P"
     ],
     "tareas_t_valores": [
      "T"
     ],
     "tareas_estado_valores": [
      "ESTADO"
     ],
     "tareas_fase_valores": [
      "FASE"
     ],
     "tareas_asignado_fkey": [
      "ASIGNADO"
     ],
     "tareas_pide_fkey": [
      "PIDE"
     ],
     "tareas_revisa_fkey": [
      "REVISA"
     ],
     "tareas_empleado_fkey": [
      "EMPLEADO"
     ],
     "tareas_entrega_fkey": [
      "ENTREGA"
     ],
     "tareas_motivo_bloqueo_valores": [
      "MOTIVO_BLOQUEO"
     ],
     "tareas_comprobar_valores": [
      "COMPROBAR"
     ],
     "tareas_herramienta_valores": [
      "HERRAMIENTA"
     ],
     "tareas_modelo_valores": [
      "MODELO"
     ]
    }
   },
   "DEPENDENCIAS": {
    "db": "dependencias",
    "clave": "ID",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "TAREA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "TAREAS"
     },
     {
      "nombre": "DE",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "TAREAS"
     },
     {
      "nombre": "ESPERA_PRODUCCION",
      "tipo": "booleano"
     }
    ],
    "restricciones": {
     "dependencias_pkey": [
      "ID"
     ],
     "dependencias_tarea_fkey": [
      "TAREA"
     ],
     "dependencias_de_fkey": [
      "DE"
     ],
     "dependencias_tarea_de_key": [
      "TAREA",
      "DE"
     ]
    }
   },
   "BITACORA": {
    "db": "bitacora",
    "clave": "ID",
    "prefijo": "B",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "TAREA",
      "tipo": "ref",
      "ref": "TAREAS"
     },
     {
      "nombre": "CUANDO",
      "tipo": "fecha_hora",
      "obligatoria": true
     },
     {
      "nombre": "QUIEN",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "PERSONA",
      "tipo": "persona"
     },
     {
      "nombre": "EMPLEADO",
      "tipo": "ref",
      "ref": "EMPLEADOS"
     },
     {
      "nombre": "TIPO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Creada",
       "Estado",
       "Nota",
       "Respuesta",
       "Revisión",
       "Sistema",
       "Cambios pedidos",
       "Causa"
      ]
     },
     {
      "nombre": "TEXTO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "ESTADO_ANTES",
      "tipo": "texto"
     },
     {
      "nombre": "ESTADO_DESPUES",
      "tipo": "texto"
     },
     {
      "nombre": "ENTREGA",
      "tipo": "ref",
      "ref": "ENTREGAS"
     },
     {
      "nombre": "INICIATIVA",
      "tipo": "ref",
      "ref": "INICIATIVAS"
     }
    ],
    "restricciones": {
     "bitacora_pkey": [
      "ID"
     ],
     "bitacora_id_formato": [
      "ID"
     ],
     "bitacora_tarea_fkey": [
      "TAREA"
     ],
     "bitacora_persona_fkey": [
      "PERSONA"
     ],
     "bitacora_empleado_fkey": [
      "EMPLEADO"
     ],
     "bitacora_tipo_valores": [
      "TIPO"
     ],
     "bitacora_entrega_fkey": [
      "ENTREGA"
     ],
     "bitacora_iniciativa_fkey": [
      "INICIATIVA"
     ]
    }
   },
   "MENSAJES": {
    "db": "mensajes",
    "clave": "ID",
    "prefijo": "M",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "SOLICITUD",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "SOLICITUDES"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha_hora",
      "obligatoria": true
     },
     {
      "nombre": "DE",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Cliente",
       "Utilo"
      ]
     },
     {
      "nombre": "QUIEN",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "TIPO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Añadido",
       "Respuesta",
       "Cambio",
       "Retirada",
       "Descartada",
       "Reabierta"
      ]
     },
     {
      "nombre": "TEXTO",
      "tipo": "texto"
     },
     {
      "nombre": "ENLACE",
      "tipo": "texto"
     },
     {
      "nombre": "INTERNO",
      "tipo": "booleano"
     }
    ],
    "restricciones": {
     "mensajes_pkey": [
      "ID"
     ],
     "mensajes_id_formato": [
      "ID"
     ],
     "mensajes_solicitud_fkey": [
      "SOLICITUD"
     ],
     "mensajes_de_valores": [
      "DE"
     ],
     "mensajes_tipo_valores": [
      "TIPO"
     ]
    }
   },
   "SERVICIOS": {
    "db": "servicios",
    "clave": "ID",
    "prefijo": "SV",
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
      "nombre": "PAQUETE",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Paquete 1",
       "Paquete 2",
       "Bolsa de horas",
       "Gratuito"
      ]
     },
     {
      "nombre": "DESCRIPCION",
      "tipo": "texto"
     },
     {
      "nombre": "PRECIO",
      "tipo": "importe"
     },
     {
      "nombre": "ACTIVO",
      "tipo": "booleano"
     }
    ],
    "restricciones": {
     "servicios_pkey": [
      "ID"
     ],
     "servicios_id_formato": [
      "ID"
     ],
     "servicios_paquete_valores": [
      "PAQUETE"
     ],
     "servicios_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "NEGOCIOS": {
    "db": "negocios",
    "clave": "ID",
    "prefijo": "N",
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
      "nombre": "SECTOR",
      "tipo": "lista",
      "valores": [
       "Hostelería",
       "Peluquería y barbería",
       "Estética",
       "Salud y fisioterapia",
       "Clínica",
       "Taller",
       "Comercio de barrio",
       "Moda",
       "Alimentación",
       "Gimnasio y deporte",
       "Otros"
      ]
     },
     {
      "nombre": "BARRIO",
      "tipo": "texto"
     },
     {
      "nombre": "DIRECCION",
      "tipo": "texto"
     },
     {
      "nombre": "CONTACTO",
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
      "nombre": "WEB",
      "tipo": "texto"
     },
     {
      "nombre": "DOLOR",
      "tipo": "texto"
     },
     {
      "nombre": "AUDITORIA",
      "tipo": "texto"
     },
     {
      "nombre": "DEMO",
      "tipo": "lista",
      "valores": [
       "Demo A · Citas",
       "Demo B · Hostelería y comercio"
      ]
     },
     {
      "nombre": "SERVICIOS",
      "tipo": "texto"
     },
     {
      "nombre": "POTENCIAL",
      "tipo": "lista",
      "valores": [
       "Alto",
       "Medio",
       "Bajo"
      ]
     },
     {
      "nombre": "FASE",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Idea",
       "Por contactar",
       "Contactado",
       "Reunión",
       "Propuesta",
       "Cliente",
       "Descartado"
      ]
     },
     {
      "nombre": "RESPONSABLE",
      "tipo": "persona"
     },
     {
      "nombre": "PROXIMO_PASO",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA_PROXIMO",
      "tipo": "fecha"
     },
     {
      "nombre": "ORIGEN",
      "tipo": "lista",
      "valores": [
       "Paseo por el barrio",
       "Google Maps",
       "Instagram",
       "Recomendación",
       "Contacto propio",
       "Otro"
      ]
     },
     {
      "nombre": "FECHA_ALTA",
      "tipo": "fecha"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "MOTIVO_DESCARTE",
      "tipo": "texto"
     },
     {
      "nombre": "ESTADO_CLIENTE",
      "tipo": "lista",
      "valores": [
       "Piloto",
       "Activo",
       "En pausa",
       "Baja"
      ]
     },
     {
      "nombre": "FECHA_CLIENTE",
      "tipo": "fecha"
     },
     {
      "nombre": "RAZON_SOCIAL",
      "tipo": "texto"
     },
     {
      "nombre": "NIF",
      "tipo": "texto"
     },
     {
      "nombre": "DIRECCION_FISCAL",
      "tipo": "texto"
     },
     {
      "nombre": "CONTRATADO",
      "tipo": "texto"
     },
     {
      "nombre": "IMPORTE",
      "tipo": "importe"
     },
     {
      "nombre": "HORAS",
      "tipo": "numero"
     },
     {
      "nombre": "CARPETA",
      "tipo": "texto"
     },
     {
      "nombre": "INICIATIVA",
      "tipo": "ref",
      "ref": "INICIATIVAS"
     }
    ],
    "restricciones": {
     "negocios_pkey": [
      "ID"
     ],
     "negocios_id_formato": [
      "ID"
     ],
     "negocios_sector_valores": [
      "SECTOR"
     ],
     "negocios_demo_valores": [
      "DEMO"
     ],
     "negocios_potencial_valores": [
      "POTENCIAL"
     ],
     "negocios_fase_valores": [
      "FASE"
     ],
     "negocios_responsable_fkey": [
      "RESPONSABLE"
     ],
     "negocios_origen_valores": [
      "ORIGEN"
     ],
     "negocios_estado_cliente_valores": [
      "ESTADO_CLIENTE"
     ],
     "negocios_iniciativa_fkey": [
      "INICIATIVA"
     ],
     "negocios_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "CONTACTOS": {
    "db": "contactos",
    "clave": "ID",
    "prefijo": "C",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "NEGOCIO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "NEGOCIOS"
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
       "Visita",
       "Llamada",
       "WhatsApp",
       "Email",
       "Instagram",
       "Reunión"
      ]
     },
     {
      "nombre": "QUIEN",
      "tipo": "persona"
     },
     {
      "nombre": "RESUMEN",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "RESULTADO",
      "tipo": "lista",
      "valores": [
       "Interesado",
       "Se lo piensa",
       "Reunión cerrada",
       "Sin respuesta",
       "No interesado"
      ]
     },
     {
      "nombre": "PROXIMO_PASO",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA_PROXIMO",
      "tipo": "fecha"
     }
    ],
    "restricciones": {
     "contactos_pkey": [
      "ID"
     ],
     "contactos_id_formato": [
      "ID"
     ],
     "contactos_negocio_fkey": [
      "NEGOCIO"
     ],
     "contactos_tipo_valores": [
      "TIPO"
     ],
     "contactos_quien_fkey": [
      "QUIEN"
     ],
     "contactos_resultado_valores": [
      "RESULTADO"
     ]
    }
   },
   "PROPUESTAS": {
    "db": "propuestas",
    "clave": "ID",
    "prefijo": "PR",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "NEGOCIO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "NEGOCIOS"
     },
     {
      "nombre": "ESTADO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Borrador",
       "Enviada",
       "Negociando",
       "Aceptada",
       "Rechazada"
      ]
     },
     {
      "nombre": "SERVICIOS",
      "tipo": "texto"
     },
     {
      "nombre": "IMPORTE",
      "tipo": "importe"
     },
     {
      "nombre": "HORAS",
      "tipo": "numero"
     },
     {
      "nombre": "FECHA_ENVIO",
      "tipo": "fecha"
     },
     {
      "nombre": "FECHA_RESPUESTA",
      "tipo": "fecha"
     },
     {
      "nombre": "RESPONSABLE",
      "tipo": "persona"
     },
     {
      "nombre": "DOCUMENTO",
      "tipo": "texto"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     }
    ],
    "restricciones": {
     "propuestas_pkey": [
      "ID"
     ],
     "propuestas_id_formato": [
      "ID"
     ],
     "propuestas_negocio_fkey": [
      "NEGOCIO"
     ],
     "propuestas_estado_valores": [
      "ESTADO"
     ],
     "propuestas_responsable_fkey": [
      "RESPONSABLE"
     ]
    }
   },
   "TABLERO": {
    "db": "tablero",
    "clave": "ID",
    "de": "TAREAS",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "INICIATIVA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "INICIATIVAS"
     },
     {
      "nombre": "EPICA",
      "tipo": "texto"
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
      "nombre": "ESTADO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Esperando",
       "En cola",
       "En curso",
       "Maqueta para ver",
       "Necesita tu respuesta",
       "Bloqueada",
       "Para revisar",
       "Aprobada",
       "Entregada",
       "Aplazada",
       "Descartada"
      ]
     },
     {
      "nombre": "FASE",
      "tipo": "lista",
      "valores": [
       "Comprobando",
       "Haciendo",
       "Revisores",
       "Corrigiendo",
       "Cerrando"
      ]
     },
     {
      "nombre": "ASIGNADO",
      "tipo": "persona",
      "obligatoria": true
     },
     {
      "nombre": "PIDE",
      "tipo": "persona",
      "obligatoria": true
     },
     {
      "nombre": "REVISA",
      "tipo": "persona",
      "obligatoria": true
     },
     {
      "nombre": "EMPLEADO",
      "tipo": "ref",
      "ref": "EMPLEADOS"
     },
     {
      "nombre": "ENTREGA",
      "tipo": "ref",
      "ref": "ENTREGAS"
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
      "nombre": "REVISAR_EL",
      "tipo": "fecha"
     },
     {
      "nombre": "REVISAR_LUEGO",
      "tipo": "fecha"
     },
     {
      "nombre": "REVISAR_LUEGO_POR",
      "tipo": "texto"
     },
     {
      "nombre": "MOTIVO_BLOQUEO",
      "tipo": "lista",
      "valores": [
       "Falta material del cliente",
       "Falta un acceso",
       "Problema técnico",
       "Un tercero"
      ]
     },
     {
      "nombre": "PREGUNTA",
      "tipo": "texto"
     },
     {
      "nombre": "MOTIVO",
      "tipo": "texto"
     },
     {
      "nombre": "CAMBIOS_PEDIDOS",
      "tipo": "fecha_hora"
     },
     {
      "nombre": "COMPROBAR",
      "tipo": "lista",
      "valores": [
       "Nada",
       "DEV",
       "Producción"
      ]
     },
     {
      "nombre": "QUE_MIRAR",
      "tipo": "texto"
     },
     {
      "nombre": "MAQUETA",
      "tipo": "texto"
     },
     {
      "nombre": "VER_EN_DEV",
      "tipo": "texto"
     },
     {
      "nombre": "PUBLICAR",
      "tipo": "booleano"
     },
     {
      "nombre": "POR_PUBLICAR",
      "tipo": "texto"
     },
     {
      "nombre": "FECHA_CIERRE",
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
      "nombre": "HERRAMIENTA",
      "tipo": "lista",
      "valores": [
       "Chat",
       "Cowork",
       "Claude Code"
      ]
     },
     {
      "nombre": "ZONA",
      "tipo": "texto"
     },
     {
      "nombre": "AUTONOMA",
      "tipo": "booleano"
     },
     {
      "nombre": "MODELO",
      "tipo": "lista",
      "valores": [
       "pequeño",
       "mediano",
       "grande"
      ]
     },
     {
      "nombre": "CREADA",
      "tipo": "fecha_hora",
      "obligatoria": true
     },
     {
      "nombre": "ORDEN",
      "tipo": "numero"
     },
     {
      "nombre": "ENTREGA_CORTA",
      "tipo": "texto"
     },
     {
      "nombre": "EN_MANOS_TIPO",
      "tipo": "lista",
      "valores": [
       "persona",
       "empleado",
       "fuera",
       "espera"
      ]
     },
     {
      "nombre": "EN_MANOS_DE",
      "tipo": "texto"
     },
     {
      "nombre": "EN_MANOS_NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "ESTADO_DESDE",
      "tipo": "fecha_hora"
     },
     {
      "nombre": "DESBLOQUEA",
      "tipo": "numero"
     }
    ],
    "restricciones": {}
   },
   "BANDEJA": {
    "db": "bandeja",
    "clave": "ID",
    "de": "SOLICITUDES",
    "soloLeer": true,
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "INICIATIVA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "INICIATIVAS"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha_hora",
      "obligatoria": true
     },
     {
      "nombre": "PERSONA",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "TIPO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Cambio o mejora",
       "Algo no funciona",
       "Duda"
      ]
     },
     {
      "nombre": "URGENTE",
      "tipo": "booleano"
     },
     {
      "nombre": "TEXTO",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "ENLACE",
      "tipo": "texto"
     },
     {
      "nombre": "VERSION",
      "tipo": "texto"
     },
     {
      "nombre": "ESTADO",
      "tipo": "lista",
      "obligatoria": true,
      "valores": [
       "Nueva",
       "Convertida en tarea",
       "Respondida",
       "Descartada",
       "Retirada"
      ]
     },
     {
      "nombre": "TAREA",
      "tipo": "ref",
      "ref": "TAREAS"
     },
     {
      "nombre": "RESPUESTA",
      "tipo": "texto"
     },
     {
      "nombre": "DECIDIDO_POR",
      "tipo": "persona"
     },
     {
      "nombre": "FECHA_DECISION",
      "tipo": "fecha_hora"
     },
     {
      "nombre": "PENDIENTE",
      "tipo": "booleano"
     },
     {
      "nombre": "TAREA_TITULO",
      "tipo": "texto"
     },
     {
      "nombre": "TAREA_ESTADO",
      "tipo": "texto"
     },
     {
      "nombre": "ESTADO_CLIENTE",
      "tipo": "lista",
      "valores": [
       "Recibida",
       "En marcha",
       "Hecha",
       "Respondida",
       "No la haremos"
      ]
     },
     {
      "nombre": "PUEDO_DECIDIR",
      "tipo": "booleano"
     },
     {
      "nombre": "POR_ATENDER",
      "tipo": "booleano"
     }
    ],
    "restricciones": {}
   }
  }
 }
};
