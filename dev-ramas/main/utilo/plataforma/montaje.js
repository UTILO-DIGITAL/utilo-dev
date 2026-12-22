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
   "version": "352f13ccb7",
   "perfiles": "todos",
   "config": {},
   "api": [
    "responder",
    "personas_gestion",
    "incidencias",
    "incidencia_cerrar",
    "pedir_cambios",
    "mirar_maqueta",
    "mover_tarea",
    "aplazar_otra_vez"
   ],
   "servidor": [
    "aprobar",
    "acciones"
   ]
  },
  {
   "id": "TABLERO",
   "modulo": "tablero",
   "titulo": "Tareas",
   "icono": "<rect x=\"3\" y=\"4\" width=\"5\" height=\"16\" rx=\"1\"/><rect x=\"10\" y=\"4\" width=\"5\" height=\"11\" rx=\"1\"/><rect x=\"17\" y=\"4\" width=\"4\" height=\"7\" rx=\"1\"/>",
   "web": "utilo/secciones/tablero.js",
   "version": "b2ae36d37c",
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
    "aplazar_otra_vez"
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
   "version": "a936182449",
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
   "version": "c7eb5e7000",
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
   "version": "de8d6200e8",
   "perfiles": "todos",
   "config": {
    "DIAS": 60
   },
   "api": [
    "avance"
   ]
  },
  {
   "id": "USO",
   "modulo": "uso",
   "titulo": "Uso",
   "icono": "<path d=\"M4 20V10\"/><path d=\"M10 20V4\"/><path d=\"M16 20v-7\"/><path d=\"M22 20H2\"/>",
   "web": "utilo/secciones/uso.js",
   "version": "71a78adcd7",
   "perfiles": [
    "admin",
    "responsable"
   ],
   "config": {
    "NO_CUENTAN": [
     "utilo.digital@gmail.com",
     "javier.canela3@gmail.com"
    ],
    "SECCIONES": {
     "telas": [
      "Hoy",
      "Marcas",
      "Historial",
      "Proveedores",
      "Mis telas",
      "Calcular precio",
      "Ferias",
      "Documentos",
      "Referentes",
      "Pedidos",
      "Economía",
      "Ajustes"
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
   "version": "ec6a9b360b",
   "perfiles": [
    "admin"
   ],
   "config": {},
   "api": [
    "lecciones"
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
 "esquema": {
  "zona": "Europe/Madrid",
  "tablas": {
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
