/* T0386 · Generado por node herramientas/montar.js telas/plataforma --web desde clientes/telas/plataforma/config.json: no se edita a mano. Lo lee nucleo/acceso-supabase.js. */
window.NUCLEO_MONTAJE = {
 "negocio": "Telas",
 "nombreApp": "Telas",
 "zona": "Europe/Madrid",
 "perfiles": [
  "admin",
  "equipo",
  "ayuda"
 ],
 "secciones": [
  {
   "id": "HOY",
   "modulo": "listado",
   "titulo": "Hoy",
   "icono": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/>",
   "web": "nucleo/secciones/listado.js",
   "version": "364c5e702e",
   "perfiles": "todos",
   "config": {
    "TABLA": "SEGUIMIENTO",
    "CLAVE": "ID",
    "CODIGO": "ID",
    "NOMBRE": "DETALLE",
    "COLUMNAS": [
     "DETALLE",
     "CON_QUIEN",
     "ID_ESTADO",
     "FECHA"
    ],
    "DETALLE": [
     "CON_QUIEN",
     "FECHA",
     "ID_ESTADO"
    ],
    "ORDEN": "FECHA",
    "FILTRO": [
     {
      "campo": "ID_ESTADO",
      "no": [
       "Hecha",
       "Descartada"
      ]
     },
     {
      "campo": "ID_TIPO",
      "no": [
       "Nota"
      ]
     }
    ],
    "BUSCAR": [],
    "CAMPOS": {
     "PARA": {
      "titulo": "Para quién"
     },
     "CON_QUIEN": {
      "titulo": "Con quién",
      "grupos": {
       "ID_MARCA": "Marcas",
       "ID_PROVEEDOR": "Proveedores",
       "ID_OTRO": "Otros"
      },
      "primero": [
       "ID_MARCA",
       "ID_PROVEEDOR",
       "ID_OTRO"
      ]
     },
     "ID_TIPO": {
      "titulo": "Tipo",
      "comun": [
       "Tarea"
      ]
     },
     "ID_TEMA": {
      "titulo": "Área",
      "genero": "f"
     },
     "ID_FORMATO": {
      "titulo": "Formato"
     },
     "ID_MARCA": {
      "titulo": "Marca"
     },
     "ID_PROVEEDOR": {
      "titulo": "Proveedor"
     },
     "ID_OTRO": {
      "titulo": "Otro contacto"
     },
     "DETALLE": {
      "titulo": "Qué hay que hacer",
      "mayuscula": true,
      "tipo": "nota"
     },
     "ID_ESTADO": {
      "titulo": "Estado",
      "comun": [
       "Pendiente"
      ],
      "colores": {
       "En curso": "info",
       "Esperando respuesta": "medio",
       "Hecha": "bien",
       "Descartada": "apagado"
      }
     },
     "NOTAS": {
      "titulo": "Notas y enlaces",
      "tipo": "nota"
     }
    },
    "FICHA": [
     {
      "titulo": "",
      "campos": [
       "ID_ESTADO",
       "FECHA",
       "PARA",
       "DETALLE",
       "ID_TIPO",
       "ID_TEMA",
       "ID_FORMATO",
       "NOTAS"
      ]
     },
     {
      "titulo": "Con quién",
      "campos": [
       "ID_MARCA",
       "ID_PROVEEDOR",
       "ID_OTRO"
      ]
     }
    ],
    "RELACIONADOS": [],
    "VISTAS": [
     {
      "id": "PLAZO",
      "titulo": "Por fecha",
      "texto": "Lo que tienes por hacer, de lo más retrasado a lo de los próximos días.",
      "agrupar": {
       "campo": "FECHA",
       "por": "plazo"
      },
      "orden": "FECHA"
     },
     {
      "id": "AREA",
      "titulo": "Por área",
      "oculta": true,
      "texto": "Lo que tienes por hacer, separado por área.",
      "agrupar": "ID_TEMA",
      "orden": "FECHA"
     }
    ],
    "AVISOS": [
     {
      "id": "PASADA",
      "titulo": "Con la fecha pasada",
      "nivel": "alto",
      "si": [
       {
        "campo": "FECHA",
        "hasta": -1
       }
      ]
     },
     {
      "id": "HOY",
      "titulo": "Es para hoy",
      "nivel": "medio",
      "si": [
       {
        "campo": "FECHA",
        "desde": 0,
        "hasta": 0
       }
      ]
     },
     {
      "id": "PRONTO",
      "titulo": "Esta semana",
      "texto": "Lo que toca en los próximos 7 días.",
      "nivel": "medio",
      "dias": 7,
      "si": [
       {
        "campo": "FECHA",
        "desde": 1,
        "hasta": "dias"
       }
      ]
     },
     {
      "id": "ESPERANDO",
      "titulo": "Esperando respuesta hace días",
      "texto": "Para insistir.",
      "nivel": "medio",
      "dias": 5,
      "si": [
       {
        "campo": "ID_ESTADO",
        "es": "Esperando respuesta"
       },
       {
        "campo": "FECHA",
        "hasta": "-dias"
       }
      ]
     },
     {
      "id": "SIN_FECHA",
      "titulo": "Sin fecha",
      "nivel": "info",
      "si": [
       {
        "campo": "FECHA",
        "vacio": true
       }
      ]
     }
    ],
    "EDITAR": [
     "FECHA",
     "PARA",
     "ID_TIPO",
     "ID_ESTADO",
     "ID_TEMA",
     "ID_FORMATO",
     "DETALLE",
     "NOTAS",
     "ID_MARCA",
     "ID_PROVEEDOR",
     "ID_OTRO"
    ],
    "CREAR": true,
    "NUEVO_ID": "",
    "BORRAR": {},
    "ACCIONES": [
     {
      "titulo": "Mandárselas",
      "vista": "telas/resumen/resumen.js",
      "enFila": true,
      "perfiles": [
       "equipo"
      ],
      "si": [
       {
        "campo": "ID_REUNION",
        "vacio": false
       },
       {
        "campo": "ID_ESTADO",
        "no": [
         "Hecha",
         "Descartada"
        ]
       }
      ],
      "api": [
       "reunion_mensaje",
       "reunion_mensaje_guardar"
      ],
      "version": "939c855a1a"
     }
    ],
    "GUARDAR": "solo",
    "MIAS": {
     "campo": "PARA",
     "sinNadie": [
      "Equipo"
     ]
    },
    "AYUDA": false,
    "RAPIDO": false,
    "NUEVA": {
     "ID_ESTADO": "Pendiente",
     "ID_TIPO": "Tarea",
     "FECHA": "hoy"
    },
    "RAPIDAS": {
     "HECHA": {
      "campo": "ID_ESTADO",
      "valor": "Hecha"
     },
     "PASAR": "FECHA",
     "CERRAR_HOY": true,
     "HABLADO": "NOTAS",
     "SI": [
      {
       "campo": "ID_TIPO",
       "no": [
        "Nota"
       ]
      },
      {
       "campo": "ID_ESTADO",
       "no": [
        "Hecha",
        "Descartada"
       ]
      }
     ],
     "SIGUIENTE": {
      "con": [
       "ID_MARCA",
       "ID_PROVEEDOR"
      ],
      "copia": [
       "ID_MARCA",
       "ID_PROVEEDOR",
       "ID_OTRO",
       "ID_TEMA",
       "PARA"
      ],
      "pone": {
       "ID_TIPO": "Tarea",
       "ID_ESTADO": "Pendiente"
      }
     }
    },
    "ALTA": {
     "titulo": "Nueva tarea",
     "campos": [
      "DETALLE",
      "CON_QUIEN",
      "FECHA",
      "ID_TEMA",
      "PARA"
     ],
     "mas": [
      "ID_TIPO",
      "ID_FORMATO",
      "NOTAS"
     ]
    },
    "DEDUCIR": {
     "ID_TEMA": {
      "ID_MARCA": "Clientes",
      "ID_PROVEEDOR": "Proveedores"
     }
    },
    "CONTEXTO": {
     "campo": "CON_QUIEN",
     "notas": "NOTAS",
     "hecho": [
      {
       "o": [
        {
         "campo": "ID_ESTADO",
         "es": [
          "Hecha"
         ]
        },
        {
         "campo": "ID_TIPO",
         "es": [
          "Nota"
         ]
        }
       ]
      }
     ],
     "de": {
      "ID_MARCA": {
       "tabla": "MARCAS",
       "seccion": "marcas",
       "sub": [
        "CIUDAD",
        "QUE_FABRICAN"
       ],
       "chips": [
        {
         "campo": "ID_FASE",
         "sinNumero": true
        },
        {
         "campo": "ID_PRIORIDAD",
         "antes": "Prioridad"
        }
       ],
       "nota": "NOTA",
       "lineas": [
        {
         "titulo": "Buscan",
         "tabla": "NECESIDADES",
         "campo": "ID_MARCA",
         "columnas": [
          "MATERIAL",
          {
           "campo": "PAGAN_HOY",
           "antes": "pagan hoy",
           "despues": " €/m"
          },
          {
           "campo": "PRECIO_OBJETIVO",
           "antes": "objetivo",
           "despues": " €/m"
          }
         ]
        },
        {
         "titulo": "Hablar con",
         "tabla": "PERSONAS",
         "campo": "ID_MARCA",
         "columnas": [
          "NOMBRE",
          "CARGO",
          "TELEFONO"
         ]
        }
       ]
      },
      "ID_PROVEEDOR": {
       "tabla": "PROVEEDORES",
       "seccion": "proveedores",
       "sub": [
        "ZONA",
        "QUE_TIENEN"
       ],
       "chips": [
        {
         "campo": "ID_ESTADO",
         "sinNumero": true
        },
        {
         "campo": "ID_PRIORIDAD",
         "antes": "Prioridad"
        }
       ],
       "nota": "OJO",
       "lineas": [
        {
         "titulo": "Hablar con",
         "tabla": "PERSONAS",
         "campo": "ID_PROVEEDOR",
         "columnas": [
          "NOMBRE",
          "CARGO",
          "TELEFONO"
         ]
        }
       ]
      }
     }
    },
    "RESUMEN": {},
    "ARRIBA": [
     {
      "tabla": "INTERESADOS",
      "fecha": "FECHA",
      "filas": [
       "interesado desde el catálogo",
       "interesados desde el catálogo"
      ],
      "vista": "telas/interesados/interesados.js",
      "tablas": [
       {
        "tabla": "TELAS"
       },
       {
        "tabla": "DISENOS"
       },
       {
        "tabla": "ESTADOS_TELA"
       },
       {
        "tabla": "MARCAS"
       },
       {
        "tabla": "PERSONAS"
       },
       {
        "tabla": "FASES"
       }
      ],
      "api": [
       "interesado_pasar",
       "interesado_volver"
      ],
      "abierta": true,
      "version": "187108a91e"
     },
     {
      "tabla": "FERIAS",
      "seccion": "ferias",
      "si": [
       {
        "campo": "VOY",
        "vacio": true
       },
       {
        "campo": "FECHA_INICIO",
        "desde": 0,
        "hasta": "dias"
       }
      ],
      "dias": 45,
      "fecha": "FECHA_INICIO",
      "fin": "FECHA_FIN",
      "titulo": [
       "NOMBRE",
       "CIUDAD"
      ],
      "debajo": [
       "PARA_QUE"
      ],
      "etiqueta": "Feria en {dias} días: decide si vas",
      "filas": [
       "feria por decidir",
       "ferias por decidir"
      ],
      "botones": [
       {
        "titulo": "Voy",
        "poner": {
         "VOY": "Sí"
        },
        "hecho": "Apuntado: vas a {nombre}."
       },
       {
        "titulo": "No voy",
        "poner": {
         "VOY": "No"
        },
        "hecho": "Apuntado: no vas a {nombre}."
       }
      ],
      "ver": "Ver la feria"
     }
    ],
    "OBLIGATORIAS": [
     "DETALLE",
     "ID_ESTADO"
    ],
    "TEXTO": "Lo que tienes por hacer.",
    "FILTROS": [],
    "FILAS": [
     "tarea",
     "tareas"
    ],
    "VACIO": "No tienes nada pendiente.",
    "ANTIGUO": false,
    "VALORES": {},
    "PROHIBIDO": [
     "CONTRASENA",
     "CUENTA",
     "DNI"
    ],
    "PERSONALIZAN": [],
    "VENTAS": {},
    "MUESTRAS": {
     "tabla": "INTERESES",
     "campo": "ID_MARCA",
     "con": "ID_MARCA",
     "foto": "ID_TELA.ENLACE_FOTO",
     "si": [
      {
       "campo": "ESTADO",
       "no": [
        "Descartada"
       ]
      }
     ],
     "max": 1,
     "mas": false
    },
    "SOLO_LEER": [],
    "ANADIR": {
     "tablas": [
      "TEMAS",
      "FORMATOS"
     ],
     "perfiles": [
      "equipo"
     ]
    },
    "PREFERENCIAS": "",
    "_refs": {
     "SEGUIMIENTO": {
      "ID_TIPO": "TIPOS_SEGUIMIENTO",
      "ID_TEMA": "TEMAS",
      "ID_ESTADO": "ESTADOS_TAREA",
      "ID_FORMATO": "FORMATOS",
      "ID_MARCA": "MARCAS",
      "ID_PROVEEDOR": "PROVEEDORES",
      "ID_OTRO": "OTROS_CONTACTOS"
     },
     "MARCAS": {
      "ID_FASE": "FASES",
      "ID_TIPO_MARCA": "TIPOS_MARCA",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_VIA": "VIAS"
     },
     "NECESIDADES": {
      "ID_MARCA": "MARCAS",
      "ID_IMPORTAN": "SI_NO",
      "ID_ANTICIPO": "SI_NO"
     },
     "PERSONAS": {
      "ID_MARCA": "MARCAS",
      "ID_PROVEEDOR": "PROVEEDORES"
     },
     "PROVEEDORES": {
      "ID_ESTADO": "ESTADOS_PROVEEDOR",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_TIPO": "TIPOS_PROVEEDOR",
      "ID_VIA": "VIAS",
      "ID_REGION": "REGIONES",
      "ID_A_TRAVES_DE": "PROVEEDORES"
     },
     "INTERESADOS": {},
     "TELAS": {
      "ID_DISENO": "DISENOS",
      "ID_ESTADO": "ESTADOS_TELA",
      "ID_SIMULACION": "SIMULACIONES",
      "ID_DIBUJO": "DIBUJOS",
      "ID_COLOR": "COLORES",
      "ID_COLOR_2": "COLORES"
     },
     "DISENOS": {
      "ID_TECNICA": "TECNICAS",
      "ID_PROVEEDOR": "PROVEEDORES"
     },
     "ESTADOS_TELA": {},
     "FASES": {},
     "FERIAS": {
      "ID_PRIORIDAD": "PRIORIDADES"
     },
     "INTERESES": {
      "ID_TELA": "TELAS",
      "ID_MARCA": "MARCAS"
     },
     "TIPOS_SEGUIMIENTO": {},
     "TEMAS": {},
     "ESTADOS_TAREA": {},
     "FORMATOS": {},
     "OTROS_CONTACTOS": {},
     "TIPOS_MARCA": {},
     "PRIORIDADES": {},
     "VIAS": {},
     "SI_NO": {},
     "ESTADOS_PROVEEDOR": {},
     "TIPOS_PROVEEDOR": {},
     "REGIONES": {},
     "SIMULACIONES": {},
     "DIBUJOS": {},
     "COLORES": {},
     "TECNICAS": {}
    },
    "_hay": {
     "historial_fila": true
    }
   },
   "api": [
    "historial_fila",
    "interesado_pasar",
    "interesado_volver",
    "reunion_mensaje",
    "reunion_mensaje_guardar"
   ],
   "base": "LISTADO",
   "cifra": {
    "tabla": "SEGUIMIENTO",
    "donde": {},
    "si": [
     {
      "campo": "ID_ESTADO",
      "no": [
       "Hecha",
       "Descartada"
      ]
     },
     {
      "campo": "ID_TIPO",
      "no": [
       "Nota"
      ]
     },
     {
      "campo": "FECHA",
      "hasta": -1
     }
    ],
    "dias": null,
    "directo": [],
    "que": "con la fecha pasada",
    "refs": {
     "ID_ESTADO": "ESTADOS_TAREA",
     "ID_TIPO": "TIPOS_SEGUIMIENTO"
    },
    "mas": [
     {
      "tabla": "INTERESADOS",
      "donde": {},
      "si": [],
      "dias": null,
      "directo": [],
      "que": "desde el catálogo"
     }
    ],
    "mias": {
     "campo": "PARA",
     "sinNadie": [
      "Equipo"
     ]
    }
   }
  },
  {
   "id": "MARCAS",
   "modulo": "listado",
   "titulo": "Marcas",
   "icono": "<circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.6.9 2.6 2.6 3 5.2\"/>",
   "web": "nucleo/secciones/listado.js",
   "version": "364c5e702e",
   "perfiles": "todos",
   "config": {
    "TABLA": "MARCAS",
    "CLAVE": "ID",
    "CODIGO": "ID",
    "NOMBRE": "NOMBRE",
    "COLUMNAS": [
     "NOMBRE",
     "LISTA",
     "ID_FASE",
     "PROXIMO_PASO",
     "FECHA_PASO",
     "CIUDAD"
    ],
    "DETALLE": [
     "ID_FASE",
     "PROXIMO_PASO"
    ],
    "ORDEN": "NOMBRE",
    "FILTRO": [],
    "BUSCAR": [],
    "CAMPOS": {
     "NOMBRE": {
      "titulo": "Marca"
     },
     "ID_FASE": {
      "titulo": "Fase",
      "genero": "f",
      "tipo": "estado",
      "colores": {
       "2 Interesado": "info",
       "Descartado": "apagado",
       "En pausa": "apagado",
       "8 Primer pedido": "bien",
       "9 Cliente habitual": "bien"
      },
      "sinNumero": true,
      "nombres": {
       "1 Contactado": "Contactada",
       "2 Interesado": "Interesada",
       "Descartado": "Descartada"
      }
     },
     "ID_TIPO_MARCA": {
      "titulo": "Tipo"
     },
     "ID_PRIORIDAD": {
      "titulo": "Prioridad",
      "genero": "f"
     },
     "ID_VIA": {
      "titulo": "Primer contacto por",
      "nombres": {
       "IG": "Instagram"
      }
     },
     "WEB": {
      "tipo": "enlace"
     },
     "INSTAGRAM": {
      "titulo": "Instagram",
      "tipo": "instagram"
     },
     "QUE_FABRICAN": {
      "titulo": "Qué fabrican"
     },
     "NOTA": {
      "titulo": "Resumen"
     },
     "NOTAS": {
      "tipo": "nota",
      "titulo": "Notas"
     },
     "PROXIMO_PASO": {
      "titulo": "Lo más urgente",
      "de": {
       "tabla": "SEGUIMIENTO",
       "campo": "ID_MARCA",
       "filtro": [
        {
         "campo": "ID_ESTADO",
         "no": [
          "Hecha",
          "Descartada"
         ]
        },
        {
         "campo": "ID_TIPO",
         "no": [
          "Nota"
         ]
        }
       ],
       "orden": "FECHA",
       "columna": "DETALLE"
      },
      "ir": {
       "seccion": "hoy",
       "texto": "en su tarea"
      },
      "enBlanco": true
     },
     "FECHA_PASO": {
      "titulo": "Cuándo",
      "tipo": "fecha",
      "de": {
       "tabla": "SEGUIMIENTO",
       "campo": "ID_MARCA",
       "filtro": [
        {
         "campo": "ID_ESTADO",
         "no": [
          "Hecha",
          "Descartada"
         ]
        },
        {
         "campo": "ID_TIPO",
         "no": [
          "Nota"
         ]
        }
       ],
       "orden": "FECHA",
       "columna": "FECHA"
      },
      "ir": {
       "seccion": "hoy",
       "texto": "en su tarea"
      },
      "enBlanco": true
     },
     "DIRECCION": {
      "titulo": "Dirección (envíos)"
     },
     "ULTIMA_VENTA": {
      "titulo": "Último pedido",
      "tipo": "fecha",
      "venta": "ultima"
     },
     "LISTA": {
      "titulo": "Es",
      "colores": {
       "Cliente": "bien"
      },
      "opciones": [
       "Cliente",
       "Prospección",
       "Competencia"
      ],
      "sin": "Sin clasificar"
     }
    },
    "FICHA": [
     {
      "titulo": "En qué punto está",
      "campos": [
       "ID_FASE",
       "ID_PRIORIDAD",
       "NOTA",
       "PROXIMO_PASO",
       "FECHA_PASO"
      ]
     },
     {
      "titulo": "La marca",
      "campos": [
       "ID_TIPO_MARCA",
       "QUE_FABRICAN",
       "CIUDAD",
       "DIRECCION",
       "WEB",
       "INSTAGRAM",
       "ID_VIA",
       "NOTAS"
      ]
     }
    ],
    "RELACIONADOS": [
     {
      "titulo": "Personas de contacto",
      "tabla": "PERSONAS",
      "campo": "ID_MARCA",
      "con": "ID",
      "columnas": [
       "NOMBRE",
       "CARGO",
       "EMAIL",
       "TELEFONO"
      ],
      "nombre": "NOMBRE",
      "campos": {
       "EMAIL": {
        "tipo": "email",
        "valida": true
       },
       "TELEFONO": {
        "titulo": "Teléfono / WhatsApp",
        "tipo": "telefono"
       },
       "NOMBRE": {
        "siVacio": "Contacto"
       }
      },
      "editar": true,
      "crear": true,
      "quitar": true,
      "obligatorias": [
       "NOMBRE"
      ],
      "filas": [
       "persona de contacto",
       "personas de contacto"
      ]
     },
     {
      "titulo": "Qué buscan",
      "tabla": "NECESIDADES",
      "campo": "ID_MARCA",
      "con": "ID",
      "clave": "ID_MARCA",
      "nombre": "QUE_TELAS",
      "columnas": [
       "MATERIAL",
       "QUE_TELAS",
       "ANCHO",
       "PESO",
       "MARTINDALE_MIN",
       "PAGAN_HOY",
       "PRECIO_OBJETIVO",
       "CANTIDADES",
       "ID_IMPORTAN",
       "ID_ANTICIPO"
      ],
      "campos": {
       "MATERIAL": {
        "titulo": "Material"
       },
       "QUE_TELAS": {
        "titulo": "Qué telas"
       },
       "ANCHO": {
        "titulo": "Ancho (cm)"
       },
       "PESO": {
        "titulo": "Peso (g/m²)"
       },
       "MARTINDALE_MIN": {
        "titulo": "Martindale mín."
       },
       "PAGAN_HOY": {
        "titulo": "Paga hoy por este material (€/m)"
       },
       "PRECIO_OBJETIVO": {
        "titulo": "Precio objetivo (€/m)"
       },
       "CANTIDADES": {
        "titulo": "Cantidades y reposición"
       },
       "ID_IMPORTAN": {
        "titulo": "¿Importan ellos? (EORI)"
       },
       "ID_ANTICIPO": {
        "titulo": "¿Aceptan anticipo 50 %?"
       }
      },
      "datos": true,
      "editar": true,
      "crear": true,
      "quitar": true,
      "alta": [
       "MATERIAL",
       "QUE_TELAS",
       "PAGAN_HOY"
      ],
      "filas": [
       "lo que buscan",
       "lo que buscan"
      ]
     },
     {
      "titulo": "Comparativa",
      "tabla": "COMPARATIVA",
      "campo": "ID_MARCA",
      "con": "ID",
      "nombre": "SU_TELA",
      "vacio": "Ninguna todavía.",
      "crear": true,
      "alta": [
       "SU_TELA",
       "USO",
       "COMPOSICION",
       "ID_TECNICA",
       "ANCHO",
       "PRECIO_A_BATIR",
       "ID_TIPO_PRECIO",
       "ID_DISENO"
      ],
      "obligatorias": [
       "SU_TELA"
      ],
      "poner": {
       "ID_ESTADO": "Buscando"
      },
      "filas": [
       "comparativa",
       "comparativas"
      ],
      "perfiles": [
       "equipo"
      ],
      "tarjeta": {
       "titulo": "SU_TELA",
       "linea": [
        "HOY"
       ],
       "debajo": [
        "ID_ESTADO"
       ],
       "comparar": {
        "titulos": [
         "Su tela",
         "Tu alternativa"
        ],
        "filas": [
         {
          "titulo": "Tela",
          "campos": [
           "SU_TELA",
           "ID_DISENO"
          ]
         },
         {
          "titulo": "Composición",
          "campos": [
           "COMPOSICION",
           "ALT_COMPOSICION"
          ]
         },
         {
          "titulo": "Técnica",
          "campos": [
           "ID_TECNICA",
           "ID_DISENO.ID_TECNICA"
          ]
         },
         {
          "titulo": "Ancho (cm)",
          "campos": [
           "ANCHO",
           "ID_DISENO.ANCHO"
          ]
         },
         {
          "titulo": "Peso (g/m²)",
          "campos": [
           "GSM",
           "ID_DISENO.GSM"
          ]
         },
         {
          "titulo": "Por metro",
          "campos": [
           "PRECIO_SU",
           "MI_COSTE"
          ]
         },
         {
          "titulo": "Por m²",
          "campos": [
           "M2_SU",
           "M2_MIO"
          ]
         }
        ]
       },
       "detalle": [
        "USO",
        "PROVEEDOR_HOY",
        "NOTAS"
       ]
      },
      "campos": {
       "SU_TELA": {
        "titulo": "Su tela hoy"
       },
       "ID_TIPO_PRECIO": {
        "titulo": "Qué es ese precio"
       },
       "ID_DISENO": {
        "titulo": "Tu alternativa (de Mis telas)"
       },
       "USO": {
        "titulo": "Para",
        "ayuda": "Para qué la usa (cabeceros, cojines, sillas…): el peso que pide sale de tu tabla de gramajes."
       },
       "ANCHO": {
        "titulo": "Ancho (cm)"
       },
       "GSM": {
        "titulo": "Peso (g/m²)"
       },
       "ID_DISENO.ANCHO": {
        "titulo": "Ancho (cm)"
       },
       "ID_DISENO.GSM": {
        "titulo": "Peso (g/m²)"
       },
       "PRECIO_A_BATIR": {
        "titulo": "Su precio",
        "tipo": "importe",
        "unidad": "€/m",
        "valida": "mas0"
       },
       "ID_ESTADO": {
        "titulo": "Estado"
       },
       "NOTAS": {
        "titulo": "Notas",
        "tipo": "nota"
       },
       "MI_COSTE": {
        "envio": "$ARANCEL",
        "falta": "Falta el arancel",
        "titulo": "Te cuesta (sin envío)",
        "tipo": "importe",
        "unidad": "€/m",
        "calculo": [
         "+",
         [
          "redondear",
          [
           "/",
           "ID_DISENO.COSTE_INR",
           "$RUPIAS"
          ],
          2
         ],
         [
          "redondear",
          [
           "*",
           [
            "/",
            "ID_DISENO.COSTE_INR",
            "$RUPIAS"
           ],
           "$ARANCEL"
          ],
          2
         ]
        ],
        "ayuda": "Lo que pagas al proveedor más el arancel, sin envío: ese depende de cada pedido."
       },
       "M2_SU": {
        "titulo": "Por m²",
        "tipo": "importe",
        "unidad": "€/m²",
        "calculo": [
         "/",
         "PRECIO_A_BATIR",
         [
          "/",
          "ANCHO",
          100
         ]
        ]
       },
       "M2_MIO": {
        "titulo": "Por m²",
        "tipo": "importe",
        "unidad": "€/m²",
        "calculo": [
         "/",
         "MI_COSTE",
         [
          "/",
          "ID_DISENO.ANCHO",
          100
         ]
        ]
       },
       "HOY": {
        "titulo": "Hoy",
        "plantilla": {
         "segun": "ID_TIPO_PRECIO",
         "casos": {
          "Objetivo": "Su objetivo: {PRECIO_A_BATIR}[ ({ID_COMPETIDOR})]",
          "Catálogo": "En catálogo[ ({ID_COMPETIDOR})]: {PRECIO_A_BATIR}"
         },
         "otro": "Hoy paga {PRECIO_A_BATIR}[ ({ID_COMPETIDOR})]"
        }
       },
       "PRECIO_SU": {
        "titulo": "Precio",
        "plantilla": "{PRECIO_A_BATIR}[ · {ID_TIPO_PRECIO}]"
       },
       "PROVEEDOR_HOY": {
        "titulo": "Hoy la compra a",
        "plantilla": "{ID_COMPETIDOR}[ ({DETALLE_COMPETIDOR})]"
       },
       "ALT_COMPOSICION": {
        "titulo": "Composición",
        "de": {
         "tabla": "COMPOSICION",
         "campo": "ID_DISENO",
         "con": "ID_DISENO",
         "orden": "-PARTE",
         "columnas": [
          "PARTE",
          "ID_FIBRA"
         ],
         "campos": {
          "PARTE": {
           "tipo": "porcentaje"
          }
         }
        }
       },
       "COMPOSICION": {
        "titulo": "Composición",
        "ayuda": "En %: «60 % algodón · 40 % poliéster». Con ella, Hacer oferta compara solo con tus telas equivalentes."
       },
       "ID_TECNICA": {
        "titulo": "Técnica",
        "ayuda": "Cómo está hecha: bordado, estampado, liso… Vacía, la app la saca del nombre de su tela."
       },
       "ID_DISENO.ID_TECNICA": {
        "titulo": "Técnica"
       }
      },
      "max": 5
     },
     {
      "titulo": "Ofertas",
      "tabla": "PROPUESTAS",
      "campo": "ID_MARCA",
      "con": "ID",
      "siHay": true,
      "perfiles": [
       "equipo"
      ],
      "orden": "-FECHA",
      "max": 5,
      "seccion": "precio",
      "clave": "ID_OFERTA",
      "nombre": "ID_TELA",
      "columnas": [
       "ID_OFERTA",
       "ID_TELA",
       "ID_TELA.COLOR",
       "PRECIO",
       "METROS",
       "ENVIO",
       "COBRO_ENVIO",
       "FECHA",
       "NOTAS"
      ],
      "campos": {
       "ID_OFERTA": {
        "titulo": "Oferta"
       },
       "ID_TELA": {
        "titulo": "Tela"
       },
       "ID_TELA.COLOR": {
        "titulo": "Color"
       },
       "PRECIO": {
        "titulo": "Precio",
        "tipo": "importe",
        "unidad": "€/m"
       },
       "METROS": {
        "titulo": "Metros",
        "tipo": "numero",
        "unidad": "m"
       },
       "ENVIO": {
        "titulo": "Su parte del envío",
        "tipo": "importe",
        "unidad": "€"
       },
       "COBRO_ENVIO": {
        "titulo": "El envío, a la marca"
       },
       "FECHA": {
        "titulo": "Cuándo",
        "tipo": "fecha"
       },
       "NOTAS": {
        "titulo": "Nota"
       }
      }
     },
     {
      "titulo": "Telas que le interesan",
      "foto": "ID_TELA.ENLACE_FOTO",
      "tabla": "INTERESES",
      "seccion": "telas",
      "campo": "ID_MARCA",
      "con": "ID",
      "clave": "ID_TELA",
      "nombre": "ID_TELA",
      "columnas": [
       "ID_TELA",
       "ID_TELA.COLOR",
       "ESTADO",
       "METROS"
      ],
      "campos": {
       "ID_TELA": {
        "titulo": "Tela"
       },
       "ID_TELA.COLOR": {
        "titulo": "Color"
       },
       "ESTADO": {
        "titulo": "Su muestra",
        "opciones": [
         "Le interesa",
         "Muestra pedida",
         "Muestra enviada",
         "Le gusta",
         "Descartada"
        ],
        "colores": {
         "Le interesa": "teal",
         "Muestra pedida": "info",
         "Muestra enviada": "medio",
         "Le gusta": "bien",
         "Descartada": "apagado"
        },
        "siVacio": "Le interesa"
       },
       "METROS": {
        "titulo": "Metros",
        "tipo": "numero",
        "unidad": "m",
        "valida": true
       }
      },
      "vacio": "Ninguna todavía.",
      "editar": [
       "ESTADO",
       "METROS"
      ],
      "poner": {
       "ESTADO": "Le interesa"
      },
      "crear": true,
      "elegir": "ID_TELA",
      "quitar": true,
      "id": "{ID_TELA}·{ID_MARCA}",
      "filas": [
       "tela que le interesa",
       "telas que le interesan"
      ],
      "max": 5,
      "buscar": [
       "ID_DISENO.NOMBRE_DISENO",
       "ID_DISENO.ID_TECNICA"
      ]
     },
     {
      "titulo": "Su seguimiento",
      "tras": "En qué punto está",
      "max": 5,
      "tabla": "SEGUIMIENTO",
      "seccion": [
       {
        "id": "hoy",
        "si": [
         {
          "campo": "ID_ESTADO",
          "no": [
           "Hecha",
           "Descartada"
          ]
         },
         {
          "campo": "ID_TIPO",
          "no": [
           "Nota"
          ]
         }
        ]
       },
       "seguimiento"
      ],
      "campo": "ID_MARCA",
      "con": "ID",
      "orden": "-FECHA",
      "columnas": [
       "FECHA",
       "ID_TIPO",
       "DETALLE",
       "ID_ESTADO"
      ],
      "codigo": "ID",
      "nombre": "DETALLE",
      "campos": {
       "ID_TIPO": {
        "titulo": "Tipo"
       },
       "ID_ESTADO": {
        "titulo": "Estado",
        "colores": {
         "En curso": "info",
         "Esperando respuesta": "medio",
         "Hecha": "bien",
         "Descartada": "apagado"
        }
       }
      },
      "siHay": true
     }
    ],
    "VISTAS": [
     {
      "id": "CLIENTES",
      "titulo": "Clientes",
      "filas": [
       "cliente",
       "clientes"
      ],
      "texto": "Las marcas con las que ya has tenido la primera reunión, hayan comprado o no, con su fase y su próximo paso.",
      "filtro": [
       {
        "campo": "LISTA",
        "es": [
         "Cliente"
        ]
       },
       {
        "campo": "ID_FASE",
        "no": [
         "En pausa",
         "Descartado"
        ]
       }
      ],
      "columnas": [
       "NOMBRE",
       "ID_FASE",
       "PROXIMO_PASO",
       "FECHA_PASO",
       "CIUDAD",
       "ULTIMA_VENTA"
      ],
      "marcas": false
     },
     {
      "id": "PROSPECCION",
      "titulo": "Prospección",
      "texto": "Las marcas a las que escribir o que ya has contactado, de más a menos prioridad.",
      "filtro": [
       {
        "campo": "LISTA",
        "no": [
         "Cliente",
         "Competencia"
        ]
       },
       {
        "campo": "ID_FASE",
        "no": [
         "En pausa",
         "Descartado"
        ]
       }
      ],
      "agrupar": "ID_PRIORIDAD",
      "columnas": [
       "NOMBRE",
       "ID_FASE",
       "QUE_FABRICAN",
       "ID_VIA",
       "CIUDAD"
      ],
      "marcas": false
     },
     {
      "id": "COMPETENCIA",
      "titulo": "Competencia",
      "filas": [
       "marca de la competencia",
       "marcas de la competencia"
      ],
      "texto": "Las que venden telas como tú: a quién compran hoy tus clientes. No son para escribirles; sin avisos.",
      "filtro": [
       {
        "campo": "LISTA",
        "es": [
         "Competencia"
        ]
       }
      ],
      "columnas": [
       "NOMBRE",
       "CIUDAD",
       "WEB",
       "INSTAGRAM"
      ],
      "oculta": true
     },
     {
      "id": "TODAS",
      "titulo": "Todas",
      "texto": "Todas las marcas, también la competencia y las que están en pausa o descartadas, por fase.",
      "agrupar": "ID_FASE",
      "columnas": [
       "NOMBRE",
       "LISTA",
       "ID_FASE",
       "PROXIMO_PASO",
       "FECHA_PASO",
       "CIUDAD"
      ]
     },
     {
      "id": "EMBUDO",
      "titulo": "Clientes por fase",
      "texto": "En tres columnas: por empezar, hablando y comprando, cada uno con su fase. Los que están en pausa, en Todas.",
      "filtro": [
       {
        "campo": "LISTA",
        "es": [
         "Cliente"
        ]
       },
       {
        "campo": "ID_FASE",
        "no": [
         "En pausa",
         "Descartado"
        ]
       }
      ],
      "tablero": {
       "campo": "ID_FASE",
       "columnas": [
        {
         "titulo": "Por empezar",
         "valores": [
          "",
          "1 Contactado",
          "2 Interesado"
         ]
        },
        {
         "titulo": "Hablando",
         "valores": [
          "3 Reunión hecha",
          "4 Cuestionario enviado",
          "5 Cuestionario recibido",
          "6 Propuesta enviada",
          "7 Muestras enviadas"
         ]
        },
        {
         "titulo": "Comprando",
         "valores": [
          "8 Primer pedido",
          "9 Cliente habitual"
         ]
        }
       ]
      },
      "filas": [
       "cliente",
       "clientes"
      ],
      "oculta": true
     },
     {
      "id": "PROSPECCION_FASE",
      "titulo": "Prospección por fase",
      "texto": "Las marcas en prospección en columnas, según su fase.",
      "filtro": [
       {
        "campo": "LISTA",
        "no": [
         "Cliente",
         "Competencia"
        ]
       }
      ],
      "tablero": {
       "campo": "ID_FASE"
      },
      "oculta": true
     },
     {
      "id": "POR_TIPO",
      "titulo": "Por tipo",
      "texto": "Las marcas según qué son: marca, tienda, editor…",
      "agrupar": "ID_TIPO_MARCA",
      "oculta": true
     }
    ],
    "AVISOS": [
     {
      "id": "PASO_PASADO",
      "titulo": "Con la fecha pasada",
      "nivel": "alto",
      "si": [
       {
        "campo": "LISTA",
        "es": [
         "Cliente"
        ]
       },
       {
        "campo": "ID_FASE",
        "no": [
         "En pausa",
         "Descartado"
        ]
       },
       {
        "campo": "FECHA_PASO",
        "hasta": -1
       }
      ]
     },
     {
      "id": "SIN_PASO",
      "titulo": "Sin nada pendiente",
      "texto": "Clientes en marcha sin nada pendiente en Hoy.",
      "nivel": "medio",
      "si": [
       {
        "campo": "LISTA",
        "es": [
         "Cliente"
        ]
       },
       {
        "campo": "ID_FASE",
        "no": [
         "En pausa",
         "Descartado"
        ]
       },
       {
        "campo": "PROXIMO_PASO",
        "vacio": true
       }
      ],
      "ficha": false
     },
     {
      "id": "ALTA_SIN_CONTACTAR",
      "titulo": "Prioridad alta sin contactar",
      "nivel": "medio",
      "si": [
       {
        "campo": "LISTA",
        "no": [
         "Cliente",
         "Competencia"
        ]
       },
       {
        "campo": "ID_PRIORIDAD",
        "es": "Alta"
       },
       {
        "campo": "ID_FASE",
        "vacio": true
       }
      ]
     },
     {
      "id": "INTERESADA_SIN_PASO",
      "titulo": "Interesada sin nada pendiente",
      "plural": "Interesadas sin nada pendiente",
      "nivel": "medio",
      "si": [
       {
        "campo": "LISTA",
        "no": [
         "Cliente",
         "Competencia"
        ]
       },
       {
        "campo": "ID_FASE",
        "es": "2 Interesado"
       },
       {
        "campo": "PROXIMO_PASO",
        "vacio": true
       }
      ],
      "ficha": false
     },
     {
      "id": "REUNION_EN_PROSPECCION",
      "titulo": "Con la reunión hecha: ¿a Clientes?",
      "nivel": "info",
      "si": [
       {
        "campo": "LISTA",
        "no": [
         "Cliente",
         "Competencia"
        ]
       },
       {
        "campo": "ID_FASE",
        "es": [
         "3 Reunión hecha",
         "4 Cuestionario enviado",
         "5 Cuestionario recibido",
         "6 Propuesta enviada",
         "7 Muestras enviadas",
         "8 Primer pedido",
         "9 Cliente habitual"
        ]
       }
      ],
      "vistas": [
       "PROSPECCION"
      ]
     },
     {
      "id": "CLIENTE_SIN_REUNION",
      "titulo": "Cliente sin reunión",
      "plural": "Clientes sin reunión",
      "nivel": "info",
      "si": [
       {
        "campo": "LISTA",
        "es": [
         "Cliente"
        ]
       },
       {
        "o": [
         [
          {
           "campo": "ID_FASE",
           "vacio": true
          }
         ],
         [
          {
           "campo": "ID_FASE",
           "es": [
            "1 Contactado",
            "2 Interesado"
           ]
          }
         ]
        ]
       }
      ],
      "vistas": [
       "CLIENTES"
      ]
     },
     {
      "id": "CLIENTE_PARADO",
      "titulo": "Cliente en pausa o descartado",
      "plural": "Clientes en pausa o descartados",
      "nivel": "info",
      "si": [
       {
        "campo": "LISTA",
        "es": [
         "Cliente"
        ]
       },
       {
        "campo": "ID_FASE",
        "es": [
         "En pausa",
         "Descartado"
        ]
       }
      ],
      "vistas": [
       "TODAS"
      ]
     }
    ],
    "EDITAR": [
     "NOMBRE",
     "LISTA",
     "ID_FASE",
     "ID_PRIORIDAD",
     "NOTA",
     "ID_TIPO_MARCA",
     "QUE_FABRICAN",
     "CIUDAD",
     "DIRECCION",
     "WEB",
     "INSTAGRAM",
     "ID_VIA",
     "NOTAS"
    ],
    "CREAR": true,
    "NUEVO_ID": "",
    "BORRAR": {
     "con": [
      {
       "tabla": "PERSONAS",
       "campo": "ID_MARCA",
       "filas": [
        "persona de contacto",
        "personas de contacto"
       ]
      },
      {
       "tabla": "NECESIDADES",
       "campo": "ID_MARCA",
       "clave": "ID_MARCA",
       "filas": [
        "nota de lo que buscan",
        "notas de lo que buscan"
       ]
      },
      {
       "tabla": "INTERESES",
       "campo": "ID_MARCA",
       "filas": [
        "tela que le interesa",
        "telas que le interesan"
       ]
      }
     ],
     "bloquean": [
      {
       "tabla": "SEGUIMIENTO",
       "campo": "ID_MARCA",
       "filas": [
        "cosa en su seguimiento",
        "cosas en su seguimiento"
       ]
      },
      {
       "tabla": "COMPARATIVA",
       "campo": "ID_MARCA",
       "filas": [
        "tela en su comparativa",
        "telas en su comparativa"
       ]
      },
      {
       "tabla": "PROPUESTAS",
       "campo": "ID_MARCA",
       "filas": [
        "oferta",
        "ofertas"
       ]
      }
     ],
     "texto": "Si ya no trabajas con ella, ponla en Descartada: sigue en «Todas».",
     "sino": {
      "titulo": "Poner en Descartada",
      "poner": {
       "ID_FASE": "Descartado"
      },
      "hecho": "Está en Descartada: la encontrarás en «Todas»."
     }
    },
    "ACCIONES": [
     {
      "titulo": "Para enseñarle la próxima vez",
      "vista": "telas/recomendar/recomendar.js",
      "junto": "Telas que le interesan",
      "dentro": true,
      "api": [
       "telas_recomendar"
      ],
      "version": "7cebdba4e3"
     },
     {
      "titulo": "Tus equivalentes",
      "vista": "telas/equivalentes/equivalentes.js",
      "junto": "Comparativa",
      "dentro": true,
      "enTarjetas": true,
      "tablas": [
       "TELAS",
       "DISENOS",
       "TECNICAS",
       "ESTADOS_TELA",
       "AJUSTES",
       "COMPOSICION",
       "FIBRAS",
       "PRODUCTOS",
       "NECESIDADES",
       "TIPOS_PRECIO",
       "BASES"
      ],
      "version": "92c68f68ef"
     },
     {
      "titulo": "Nueva tarea",
      "ir": "hoy",
      "fijo": {
       "nueva": "1"
      },
      "con": {
       "ID_MARCA": "ID"
      },
      "principal": {
       "si": [
        {
         "campo": "ID_FASE",
         "no": [
          "8 Primer pedido",
          "9 Cliente habitual"
         ]
        }
       ]
      }
     },
     {
      "titulo": "Empezar reunión",
      "ir": "catalogo",
      "con": {
       "marca": "ID"
      }
     },
     {
      "titulo": "Hacer una factura",
      "principal": {
       "si": [
        {
         "campo": "ID_FASE",
         "es": [
          "8 Primer pedido",
          "9 Cliente habitual"
         ]
        }
       ]
      },
      "ir": "economia",
      "fijo": {
       "factura": "nueva"
      },
      "con": {
       "cliente": "ID_MARCA:{ID}"
      }
     },
     {
      "titulo": "Hacer oferta",
      "ir": "precio",
      "con": {
       "marca": "ID"
      }
     },
     {
      "titulo": "Pasar a Clientes",
      "poner": {
       "LISTA": "Cliente"
      },
      "hecho": "Ya es cliente: sale en la vista Clientes.",
      "texto": "¿Ya es cliente? «Pasar a Clientes» la lleva a la vista Clientes.",
      "recomendar": [
       {
        "si": [
         {
          "campo": "LISTA",
          "no": [
           "Cliente",
           "Competencia"
          ]
         },
         {
          "campo": "ID_FASE",
          "es": [
           "3 Reunión hecha",
           "4 Cuestionario enviado",
           "5 Cuestionario recibido",
           "6 Propuesta enviada",
           "7 Muestras enviadas",
           "8 Primer pedido",
           "9 Cliente habitual"
          ]
         }
        ],
        "texto": "Ya habéis tenido la reunión, pero sigue en Prospección. Desde la reunión, es cliente.",
        "aviso": "REUNION_EN_PROSPECCION"
       }
      ]
     },
     {
      "titulo": "Pasar a Prospección",
      "poner": {
       "LISTA": "Prospección"
      },
      "hecho": "Ha vuelto a Prospección: sale en esa vista.",
      "texto": "¿Ya no es cliente? «Pasar a Prospección» la devuelve a la vista Prospección.",
      "si": [
       {
        "campo": "LISTA",
        "es": [
         "Cliente"
        ]
       }
      ],
      "recomendar": [
       {
        "si": [
         {
          "campo": "LISTA",
          "es": [
           "Cliente"
          ]
         },
         {
          "campo": "ID_FASE",
          "es": [
           "En pausa"
          ]
         }
        ],
        "texto": "Está en pausa y no sale en Clientes. Si ya no es cliente, pásala a Prospección.",
        "aviso": "CLIENTE_PARADO"
       },
       {
        "si": [
         {
          "campo": "LISTA",
          "es": [
           "Cliente"
          ]
         },
         {
          "campo": "ID_FASE",
          "es": [
           "Descartado"
          ]
         }
        ],
        "texto": "Está descartada y no sale en Clientes. Si ya no es cliente, pásala a Prospección.",
        "aviso": "CLIENTE_PARADO"
       },
       {
        "si": [
         {
          "campo": "LISTA",
          "es": [
           "Cliente"
          ]
         },
         {
          "o": [
           [
            {
             "campo": "ID_FASE",
             "vacio": true
            }
           ],
           [
            {
             "campo": "ID_FASE",
             "es": [
              "1 Contactado",
              "2 Interesado"
             ]
            }
           ]
          ]
         }
        ],
        "texto": "Está en Clientes, pero aún no consta la reunión. Si ya la habéis tenido, cambia la fase; si no, pásala a Prospección.",
        "aviso": "CLIENTE_SIN_REUNION"
       }
      ]
     }
    ],
    "GUARDAR": "solo",
    "MIAS": {},
    "AYUDA": false,
    "RAPIDO": true,
    "NUEVA": {
     "LISTA": "Prospección"
    },
    "RAPIDAS": {},
    "ALTA": {
     "titulo": "Nueva marca",
     "campos": [
      "NOMBRE",
      "LISTA",
      "ID_FASE",
      "CIUDAD",
      "INSTAGRAM",
      "WEB"
     ],
     "mas": [
      "ID_PRIORIDAD",
      "ID_TIPO_MARCA",
      "QUE_FABRICAN",
      "ID_VIA",
      "NOTA"
     ],
     "abrir": true
    },
    "DEDUCIR": {},
    "CONTEXTO": {},
    "RESUMEN": {},
    "ARRIBA": [],
    "OBLIGATORIAS": [
     "NOMBRE"
    ],
    "TEXTO": "Todas las marcas: tus clientes y a las que aún escribes.",
    "FILTROS": [],
    "FILAS": [
     "marca",
     "marcas"
    ],
    "VACIO": "Aún no hay marcas.",
    "ANTIGUO": false,
    "VALORES": {
     "RUPIAS": {
      "tabla": "AJUSTES",
      "fila": "AJUSTES",
      "columna": "RUPIAS_POR_EURO"
     },
     "ARANCEL": {
      "tabla": "AJUSTES",
      "fila": "AJUSTES",
      "columna": "ARANCEL"
     }
    },
    "PROHIBIDO": [
     "CONTRASENA",
     "CUENTA",
     "DNI"
    ],
    "PERSONALIZAN": [],
    "VENTAS": {
     "seccion": "pedidos",
     "campo": "ID_MARCA",
     "titulo": "Sus pedidos",
     "nombre": "pedido"
    },
    "MUESTRAS": {
     "tabla": "INTERESES",
     "campo": "ID_MARCA",
     "foto": "ID_TELA.ENLACE_FOTO",
     "si": [
      {
       "campo": "ESTADO",
       "no": [
        "Descartada"
       ]
      }
     ],
     "max": 3
    },
    "SOLO_LEER": [],
    "ANADIR": {
     "tablas": [
      "TIPOS_MARCA",
      "VIAS"
     ],
     "perfiles": [
      "equipo"
     ]
    },
    "PREFERENCIAS": "",
    "_refs": {
     "MARCAS": {
      "ID_FASE": "FASES",
      "ID_TIPO_MARCA": "TIPOS_MARCA",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_VIA": "VIAS"
     },
     "SEGUIMIENTO": {
      "ID_TIPO": "TIPOS_SEGUIMIENTO",
      "ID_TEMA": "TEMAS",
      "ID_ESTADO": "ESTADOS_TAREA",
      "ID_FORMATO": "FORMATOS",
      "ID_MARCA": "MARCAS",
      "ID_PROVEEDOR": "PROVEEDORES",
      "ID_OTRO": "OTROS_CONTACTOS"
     },
     "PERSONAS": {
      "ID_MARCA": "MARCAS",
      "ID_PROVEEDOR": "PROVEEDORES"
     },
     "NECESIDADES": {
      "ID_MARCA": "MARCAS",
      "ID_IMPORTAN": "SI_NO",
      "ID_ANTICIPO": "SI_NO"
     },
     "COMPARATIVA": {
      "ID_MARCA": "MARCAS",
      "ID_TECNICA": "TECNICAS",
      "ID_COMPETIDOR": "COMPETIDORES",
      "ID_TIPO_PRECIO": "TIPOS_PRECIO",
      "ID_DISENO": "DISENOS",
      "ID_ESTADO": "ESTADOS_COMPARATIVA"
     },
     "COMPOSICION": {
      "ID_DISENO": "DISENOS",
      "ID_FIBRA": "FIBRAS"
     },
     "PROPUESTAS": {
      "ID_OFERTA": "OFERTAS",
      "ID_MARCA": "MARCAS",
      "ID_TELA": "TELAS"
     },
     "INTERESES": {
      "ID_TELA": "TELAS",
      "ID_MARCA": "MARCAS"
     },
     "AJUSTES": {},
     "FASES": {},
     "TIPOS_MARCA": {},
     "PRIORIDADES": {},
     "VIAS": {},
     "TIPOS_SEGUIMIENTO": {},
     "TEMAS": {},
     "ESTADOS_TAREA": {},
     "FORMATOS": {},
     "PROVEEDORES": {
      "ID_ESTADO": "ESTADOS_PROVEEDOR",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_TIPO": "TIPOS_PROVEEDOR",
      "ID_VIA": "VIAS",
      "ID_REGION": "REGIONES",
      "ID_A_TRAVES_DE": "PROVEEDORES"
     },
     "OTROS_CONTACTOS": {},
     "SI_NO": {},
     "TECNICAS": {},
     "COMPETIDORES": {},
     "TIPOS_PRECIO": {},
     "DISENOS": {
      "ID_TECNICA": "TECNICAS",
      "ID_PROVEEDOR": "PROVEEDORES"
     },
     "ESTADOS_COMPARATIVA": {},
     "FIBRAS": {},
     "OFERTAS": {
      "ID_MARCA": "MARCAS"
     },
     "TELAS": {
      "ID_DISENO": "DISENOS",
      "ID_ESTADO": "ESTADOS_TELA",
      "ID_SIMULACION": "SIMULACIONES",
      "ID_DIBUJO": "DIBUJOS",
      "ID_COLOR": "COLORES",
      "ID_COLOR_2": "COLORES"
     },
     "ESTADOS_PROVEEDOR": {},
     "TIPOS_PROVEEDOR": {},
     "REGIONES": {},
     "ESTADOS_TELA": {},
     "SIMULACIONES": {},
     "DIBUJOS": {},
     "COLORES": {}
    },
    "_hay": {
     "historial_fila": true
    }
   },
   "api": [
    "historial_fila",
    "telas_recomendar"
   ],
   "base": "LISTADO"
  },
  {
   "id": "TELAS",
   "modulo": "listado",
   "titulo": "Mis telas",
   "icono": "<path d=\"M4 5h12a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h12\"/><path d=\"M4 5v14\"/>",
   "web": "nucleo/secciones/listado.js",
   "version": "364c5e702e",
   "perfiles": [
    "equipo"
   ],
   "config": {
    "TABLA": "TELAS",
    "CLAVE": "ID",
    "CODIGO": "ID",
    "NOMBRE": "COLOR",
    "COLUMNAS": [
     "ENLACE_FOTO",
     "ID_DISENO.ID_TECNICA",
     "ID_DISENO.NOMBRE_DISENO",
     "COLOR",
     "ID_DISENO.ANCHO",
     "ID_DISENO.GSM",
     "ID_DISENO.ID_PROVEEDOR",
     "COSTE_ESPANA",
     "PORTFOLIO",
     "ID_ESTADO"
    ],
    "DETALLE": [
     "ID_DISENO.ID_TECNICA",
     "COSTE_ESPANA",
     "ID_ESTADO"
    ],
    "ORDEN": "ID",
    "FILTRO": [],
    "BUSCAR": [
     "ID",
     "COLOR",
     "ID_DISENO",
     "ID_DISENO.NOMBRE_DISENO",
     "ID_DISENO.ID_TECNICA",
     "ID_DISENO.ID_PROVEEDOR",
     "REF_PROVEEDOR",
     "FIBRAS",
     "PORTFOLIO",
     "ID_ESTADO",
     "ID_DIBUJO",
     "ID_COLOR",
     "ID_COLOR_2"
    ],
    "CAMPOS": {
     "ENLACE_FOTO": {
      "titulo": "Foto",
      "tipo": "foto"
     },
     "ENLACE_ETIQUETA": {
      "titulo": "Etiqueta",
      "tipo": "enlace"
     },
     "COLOR": {
      "titulo": "Color"
     },
     "ID_DISENO": {
      "titulo": "Diseño",
      "soloAlta": true
     },
     "ID_DISENO.NOMBRE_DISENO": {
      "titulo": "Nombre del diseño",
      "comun": [],
      "ayuda": "Cómo lo llamas (Jaipur, Lotus…). Es el mismo para todos sus colores."
     },
     "NOMBRE_Y_COLOR": {
      "titulo": "Color",
      "plantilla": "[{ID_DISENO.NOMBRE_DISENO} · ]{COLOR}"
     },
     "ID_DISENO.ID_TECNICA": {
      "titulo": "Técnica",
      "genero": "f"
     },
     "ID_DISENO.ANCHO": {
      "titulo": "Ancho (cm)",
      "unidad": "cm",
      "valida": "cifra"
     },
     "ID_DISENO.GSM": {
      "titulo": "Peso (g/m²)",
      "unidad": "g/m²",
      "valida": "cifra"
     },
     "ID_DISENO.MARTINDALE": {
      "titulo": "Martindale"
     },
     "ID_DISENO.USO": {
      "titulo": "Uso"
     },
     "ID_DISENO.LAVABLE": {
      "titulo": "Lavable"
     },
     "ID_DISENO.OEKO_TEX": {
      "titulo": "OEKO-TEX"
     },
     "ID_DISENO.BORDADO_HILO": {
      "titulo": "Hilo del bordado"
     },
     "ID_DISENO.GLM": {
      "titulo": "Peso por metro",
      "unidad": "g/m"
     },
     "ID_DISENO.RAPPORT_ANCHO": {
      "titulo": "Rapport, ancho (cm)"
     },
     "ID_DISENO.RAPPORT_LARGO": {
      "titulo": "Rapport, largo (cm)"
     },
     "ID_DISENO.COSTE_INR": {
      "titulo": "Coste del diseño",
      "tipo": "numero",
      "unidad": "₹/m",
      "privado": true,
      "ayuda": "Lo que cobra el proveedor por metro, sin arancel ni envío. Vale para todos sus colores.",
      "valida": "mas0"
     },
     "COSTE_INR": {
      "titulo": "Este color cuesta",
      "tipo": "numero",
      "unidad": "₹/m",
      "privado": true,
      "ayuda": "Solo si este color cuesta distinto de su diseño; vacío, el del diseño.",
      "valida": "mas0"
     },
     "ID_DISENO.LIMPIEZA_SECO": {
      "titulo": "Limpieza en seco"
     },
     "PESO": {
      "titulo": "Peso",
      "plantilla": "{ID_DISENO.GSM}[ · {ID_DISENO.GLM}]"
     },
     "RAPPORT": {
      "titulo": "Rapport",
      "plantilla": "{ID_DISENO.RAPPORT_ANCHO} × {ID_DISENO.RAPPORT_LARGO} cm"
     },
     "COMPOSICION": {
      "titulo": "Composición",
      "de": {
       "tabla": "COMPOSICION",
       "campo": "ID_DISENO",
       "con": "ID_DISENO",
       "orden": "-PARTE",
       "columnas": [
        "PARTE",
        "ID_FIBRA"
       ],
       "campos": {
        "PARTE": {
         "tipo": "porcentaje"
        }
       }
      }
     },
     "COSTE_ESPANA": {
      "envio": "$ARANCEL",
      "falta": "Falta el arancel",
      "titulo": "Te cuesta con el arancel",
      "tipo": "importe",
      "unidad": "€/m",
      "privado": true,
      "calculo": [
       "+",
       [
        "redondear",
        [
         "/",
         "COSTE",
         "$RUPIAS"
        ],
        2
       ],
       [
        "redondear",
        [
         "*",
         [
          "/",
          "COSTE",
          "$RUPIAS"
         ],
         "$ARANCEL"
        ],
        2
       ]
      ],
      "desglose": [
       {
        "calculo": "COSTE",
        "tipo": "numero",
        "unidad": "₹"
       },
       "→",
       {
        "calculo": [
         "/",
         "COSTE",
         "$RUPIAS"
        ]
       },
       "+",
       {
        "calculo": [
         "redondear",
         [
          "*",
          "$ARANCEL",
          100
         ],
         2
        ],
        "tipo": "numero",
        "unidad": "%"
       },
       "de arancel",
       {
        "calculo": [
         "*",
         [
          "/",
          "COSTE",
          "$RUPIAS"
         ],
         "$ARANCEL"
        ]
       }
      ],
      "ayuda": "Lo que pagas al proveedor en euros más el arancel de Ajustes, sin envío: ese lo sabes en cada pedido. El precio para cada cliente lo pones tú."
     },
     "ID_DISENO.ID_PROVEEDOR": {
      "titulo": "Proveedor",
      "privado": true
     },
     "ID_DISENO.ID_PROVEEDOR.ID_A_TRAVES_DE": {
      "titulo": "Se compra a través de",
      "privado": true
     },
     "REF_PROVEEDOR": {
      "titulo": "Referencia del proveedor",
      "privado": true
     },
     "COSTE": {
      "titulo": "Coste del proveedor (sin arancel ni envío)",
      "tipo": "numero",
      "unidad": "₹/m",
      "privado": true,
      "ayuda": "El de este color si cuesta distinto; si no, el de su diseño.",
      "calculo": [
       "o",
       "COSTE_INR",
       "ID_DISENO.COSTE_INR"
      ]
     },
     "ID_ESTADO": {
      "titulo": "Estado",
      "comun": [],
      "colores": {
       "Aprobada": "bien",
       "Propuesta a marca": "medio",
       "Muestra recibida": "teal",
       "Muestra pedida": "info",
       "Descartada": "apagado"
      }
     },
     "ID_SIMULACION": {
      "titulo": "Simular con"
     },
     "ID_DIBUJO": {
      "titulo": "Dibujo",
      "ayuda": "Liso, rayas, flores… Lo propone Claude desde la foto y lo confirmas tú."
     },
     "ID_COLOR": {
      "titulo": "Color principal",
      "ayuda": "El del dibujo; en una lisa, el suyo. El tono exacto sigue en el nombre del color."
     },
     "ID_COLOR_2": {
      "titulo": "Segundo color",
      "ayuda": "El fondo, si tiene: «rombos taupe sobre crudo» → Blanco y crudo."
     },
     "CLASIFICACION": {
      "titulo": "Dibujo y color",
      "colores": {
       "Propuesta": "medio",
       "Dudosa": "medio",
       "Confirmada": "bien"
      }
     },
     "COLORES": {
      "titulo": "Color",
      "varios": true,
      "plantilla": "{ID_COLOR}[, {ID_COLOR_2}]"
     },
     "PORTFOLIO": {
      "titulo": "Portfolio",
      "varios": true,
      "comun": [],
      "ayuda": "En qué portfolios sale. Si son varios, sepáralos con comas."
     },
     "MUESTRA_EN_MANO": {
      "titulo": "Muestra en mano"
     },
     "NOTAS": {
      "tipo": "nota",
      "titulo": "Notas"
     },
     "N_INTERESADAS": {
      "titulo": "Marcas interesadas",
      "de": {
       "tabla": "INTERESES",
       "campo": "ID_TELA",
       "filtro": [
        {
         "campo": "ESTADO",
         "no": [
          "Descartada"
         ]
        }
       ]
      }
     },
     "N_COMPARATIVAS": {
      "titulo": "Comparativas",
      "de": {
       "tabla": "COMPARATIVA",
       "campo": "ID_DISENO",
       "con": "ID_DISENO"
      }
     },
     "INTERESADAS": {
      "titulo": "Le interesa a",
      "de": {
       "tabla": "INTERESES",
       "campo": "ID_TELA",
       "columnas": [
        "ID_MARCA"
       ]
      }
     },
     "INTERESA": {
      "titulo": "Le interesa a",
      "plantilla": "[Le interesa a {INTERESADAS}]"
     },
     "FIBRAS": {
      "titulo": "Composición",
      "varios": true,
      "de": {
       "tabla": "COMPOSICION",
       "campo": "ID_DISENO",
       "con": "ID_DISENO",
       "orden": "-PARTE",
       "columnas": [
        "ID_FIBRA"
       ]
      },
      "genero": "f"
     },
     "SIRVE_PARA": {
      "titulo": "Sirve para",
      "varios": true,
      "sin": "Ningún producto",
      "ayuda": "Sale de su peso y de tu tabla de gramajes por producto (Ajustes). Vacío: no tiene peso o ningún producto de tu tabla lo admite.",
      "de": {
       "tabla": "PRODUCTOS",
       "rango": {
        "valor": "ID_DISENO.GSM",
        "desde": "GSM_DESDE",
        "hasta": "GSM_HASTA"
       },
       "orden": "ORDEN",
       "columnas": [
        "NOMBRE"
       ]
      }
     }
    },
    "FICHA": [
     {
      "titulo": "",
      "campos": [
       "ID_ESTADO",
       "COSTE_ESPANA",
       "PORTFOLIO",
       "ENLACE_FOTO"
      ]
     },
     {
      "titulo": "La tela",
      "campos": [
       "ID_DISENO",
       "ID_DISENO.NOMBRE_DISENO",
       "ID_DISENO.ID_TECNICA",
       "ID_DIBUJO",
       "ID_COLOR",
       "ID_COLOR_2",
       "CLASIFICACION",
       "ID_DISENO.BORDADO_HILO",
       "ID_DISENO.ANCHO",
       "ID_DISENO.GSM",
       "SIRVE_PARA",
       "ID_DISENO.GLM",
       "ID_DISENO.RAPPORT_ANCHO",
       "ID_DISENO.RAPPORT_LARGO",
       "ID_DISENO.MARTINDALE",
       "ID_DISENO.USO",
       "ID_DISENO.LAVABLE",
       "ID_DISENO.LIMPIEZA_SECO",
       "ID_DISENO.OEKO_TEX",
       "ENLACE_ETIQUETA"
      ]
     },
     {
      "titulo": "Proveedor y coste",
      "campos": [
       "ID_DISENO.ID_PROVEEDOR",
       "ID_DISENO.ID_PROVEEDOR.ID_A_TRAVES_DE",
       "REF_PROVEEDOR",
       "ID_DISENO.COSTE_INR",
       "COSTE_INR"
      ]
     },
     {
      "titulo": "Muestra y notas",
      "campos": [
       "MUESTRA_EN_MANO",
       "ID_SIMULACION",
       "NOTAS"
      ]
     }
    ],
    "RELACIONADOS": [
     {
      "titulo": "Composición",
      "tabla": "COMPOSICION",
      "campo": "ID_DISENO",
      "con": "ID_DISENO",
      "orden": "-PARTE",
      "columnas": [
       "PARTE",
       "ID_FIBRA"
      ],
      "nombre": "ID_FIBRA",
      "campos": {
       "PARTE": {
        "titulo": "Parte",
        "tipo": "porcentaje",
        "valida": "mas0"
       },
       "ID_FIBRA": {
        "titulo": "Fibra"
       }
      },
      "vacio": "Sin composición todavía.",
      "editar": [
       "PARTE",
       "ID_FIBRA"
      ],
      "crear": true,
      "alta": [
       "ID_FIBRA",
       "PARTE"
      ],
      "obligatorias": [
       "ID_FIBRA"
      ],
      "quitar": true,
      "id": "{ID_DISENO}·{ID_FIBRA}",
      "filas": [
       "fibra",
       "fibras"
      ],
      "suma": {
       "campo": "PARTE",
       "total": 100
      }
     },
     {
      "titulo": "Ofertas",
      "tabla": "PROPUESTAS",
      "campo": "ID_TELA",
      "con": "ID",
      "siHay": true,
      "orden": "-FECHA",
      "max": 5,
      "seccion": "precio",
      "clave": "ID_OFERTA",
      "nombre": "ID_MARCA",
      "columnas": [
       "ID_OFERTA",
       "ID_MARCA",
       "PRECIO",
       "METROS",
       "ENVIO",
       "COBRO_ENVIO",
       "FECHA",
       "NOTAS"
      ],
      "campos": {
       "ID_OFERTA": {
        "titulo": "Oferta"
       },
       "ID_MARCA": {
        "titulo": "Marca"
       },
       "PRECIO": {
        "titulo": "Precio",
        "tipo": "importe",
        "unidad": "€/m"
       },
       "METROS": {
        "titulo": "Metros",
        "tipo": "numero",
        "unidad": "m"
       },
       "ENVIO": {
        "titulo": "Su parte del envío",
        "tipo": "importe",
        "unidad": "€"
       },
       "COBRO_ENVIO": {
        "titulo": "El envío, a la marca"
       },
       "FECHA": {
        "titulo": "Cuándo",
        "tipo": "fecha"
       },
       "NOTAS": {
        "titulo": "Nota"
       }
      }
     },
     {
      "titulo": "Marcas",
      "vacio": "Todavía no se la has propuesto a ninguna marca.",
      "juntar": [
       {
        "tabla": "FACTURA_LINEAS",
        "campo": "CONCEPTO",
        "con": "ID",
        "alFinal": true,
        "quien": "ID_FACTURA.ID_CONTRAPARTE",
        "si": [
         {
          "campo": "ID_FACTURA.TIPO",
          "es": [
           "Emitida"
          ]
         },
         {
          "campo": "ID_FACTURA.ESTADO",
          "no": [
           "Anulada"
          ]
         }
        ],
        "cuando": "ID_FACTURA.FECHA",
        "estado": "La ha comprado",
        "color": "bien"
       },
       {
        "tabla": "INTERESES",
        "campo": "ID_TELA",
        "con": "ID",
        "quien": "ID_MARCA",
        "si": [
         {
          "campo": "ESTADO",
          "vacio": false
         },
         {
          "campo": "ESTADO",
          "no": [
           "Le interesa"
          ]
         }
        ],
        "estadoDe": "ESTADO",
        "colores": {
         "Muestra pedida": "info",
         "Muestra enviada": "medio",
         "Le gusta": "bien",
         "Descartada": "apagado"
        }
       },
       {
        "tabla": "COMPARATIVA",
        "campo": "ID_DISENO",
        "con": "ID_DISENO",
        "quien": "ID_MARCA",
        "si": [
         {
          "campo": "ID_ESTADO",
          "no": [
           "Buscando"
          ]
         }
        ],
        "estado": "Propuesta",
        "color": "medio"
       },
       {
        "tabla": "INTERESES",
        "campo": "ID_TELA",
        "con": "ID",
        "quien": "ID_MARCA",
        "estado": "Le interesa",
        "color": "teal"
       }
      ]
     }
    ],
    "VISTAS": [
     {
      "id": "MUESTRARIO",
      "titulo": "Muestrario",
      "texto": "Tus telas en fotos, con lo que te cuesta cada una con el arancel. Toca una para ver su ficha.",
      "filtro": [
       {
        "campo": "ID_ESTADO",
        "no": [
         "Descartada"
        ]
       }
      ],
      "galeria": {
       "foto": "ENLACE_FOTO",
       "titulo": "ID_DISENO.ID_TECNICA",
       "debajo": [
        "NOMBRE_Y_COLOR",
        "INTERESA"
       ],
       "cifra": "COSTE_ESPANA",
       "sinCifra": "Sin coste aún",
       "avisoSinCifra": "SIN_COSTE"
      }
     },
     {
      "id": "CATALOGO",
      "titulo": "Mi catálogo",
      "texto": "Tu catálogo, color por color, con lo que te cuesta cada una con el arancel.",
      "filtro": [
       {
        "campo": "ID_ESTADO",
        "no": [
         "Descartada"
        ]
       }
      ],
      "agrupar": "ID_DISENO.ID_TECNICA"
     },
     {
      "id": "MUESTRAS",
      "titulo": "Muestras",
      "texto": "Las muestras que has pedido o que ya tienes.",
      "filtro": [
       {
        "campo": "ID_ESTADO",
        "es": [
         "Muestra pedida",
         "Muestra recibida"
        ]
       }
      ],
      "oculta": true
     },
     {
      "id": "TODAS",
      "titulo": "Todas",
      "texto": "Todas tus telas, también las descartadas, por técnica.",
      "agrupar": "ID_DISENO.ID_TECNICA"
     }
    ],
    "AVISOS": [
     {
      "id": "SIN_COSTE",
      "titulo": "Interesa y no tiene coste",
      "plural": "Interesan y no tienen coste",
      "texto": "Le interesa a una marca y no tiene coste del proveedor.",
      "nivel": "medio",
      "fila": false,
      "si": [
       {
        "o": [
         [
          {
           "campo": "N_INTERESADAS",
           "mayor": 0
          }
         ],
         [
          {
           "campo": "N_COMPARATIVAS",
           "mayor": 0
          }
         ]
        ]
       },
       {
        "campo": "COSTE_INR",
        "vacio": true
       },
       {
        "campo": "ID_DISENO.COSTE_INR",
        "vacio": true
       },
       {
        "campo": "ID_ESTADO",
        "no": [
         "Descartada"
        ]
       }
      ]
     },
     {
      "id": "SIN_FOTO",
      "titulo": "Sin foto",
      "nivel": "info",
      "si": [
       {
        "campo": "ENLACE_FOTO",
        "vacio": true
       },
       {
        "campo": "ID_ESTADO",
        "no": [
         "Descartada"
        ]
       }
      ]
     }
    ],
    "EDITAR": [
     "COLOR",
     "ID_ESTADO",
     "PORTFOLIO",
     "ENLACE_FOTO",
     "ID_DISENO",
     "ID_DISENO.NOMBRE_DISENO",
     "ENLACE_ETIQUETA",
     "REF_PROVEEDOR",
     "COSTE_INR",
     "MUESTRA_EN_MANO",
     "ID_SIMULACION",
     "NOTAS",
     "ID_DISENO.ID_TECNICA",
     "ID_DISENO.ID_PROVEEDOR",
     "ID_DISENO.BORDADO_HILO",
     "ID_DISENO.ANCHO",
     "ID_DISENO.GSM",
     "ID_DISENO.GLM",
     "ID_DISENO.RAPPORT_ANCHO",
     "ID_DISENO.RAPPORT_LARGO",
     "ID_DISENO.MARTINDALE",
     "ID_DISENO.USO",
     "ID_DISENO.LAVABLE",
     "ID_DISENO.LIMPIEZA_SECO",
     "ID_DISENO.OEKO_TEX",
     "ID_DISENO.COSTE_INR",
     "ID_DIBUJO",
     "ID_COLOR",
     "ID_COLOR_2",
     "CLASIFICACION"
    ],
    "CREAR": true,
    "NUEVO_ID": "{ID_DISENO}-{n:2}",
    "BORRAR": {
     "con": [
      {
       "tabla": "INTERESES",
       "campo": "ID_TELA",
       "filas": [
        "marca interesada",
        "marcas interesadas"
       ]
      }
     ],
     "bloquean": [
      {
       "tabla": "FACTURA_LINEAS",
       "campo": "CONCEPTO",
       "alFinal": true,
       "filas": [
        "factura",
        "facturas"
       ]
      },
      {
       "tabla": "PROPUESTAS",
       "campo": "ID_TELA",
       "filas": [
        "oferta",
        "ofertas"
       ]
      }
     ],
     "texto": "Si ya no la trabajas, ponla en Descartada: sigue en «Todas».",
     "sino": {
      "titulo": "Poner en Descartada",
      "poner": {
       "ID_ESTADO": "Descartada"
      },
      "hecho": "Sigue en «Todas», como descartada."
     }
    },
    "ACCIONES": [
     {
      "titulo": "Hacer foto",
      "vista": "telas/fotos/fotos.js",
      "junto": "ENLACE_FOTO",
      "alta": {
       "titulo": "Foto de una tela",
       "texto": "La eliges después"
      },
      "cargar": true,
      "cubos": [
       "fotos"
      ],
      "nueva": {
       "ID_ESTADO": "Candidata"
      },
      "refs": {
       "ID_ESTADO": "ESTADOS_TELA"
      },
      "version": "c84f5a6e75"
     },
     {
      "titulo": "Ver en ambientes",
      "vista": "telas/ambientes/ambientes.js",
      "junto": "ENLACE_FOTO",
      "si": [
       {
        "campo": "ENLACE_FOTO",
        "vacio": false
       }
      ],
      "falta": "Pon una foto de la tela para verla en ambientes.",
      "version": "61913b1824"
     },
     {
      "titulo": "Portada en el catálogo",
      "vista": "telas/portada/portada.js",
      "junto": "ENLACE_FOTO",
      "dentro": true,
      "si": [
       {
        "campo": "ID_DISENO",
        "vacio": false
       }
      ],
      "version": "6579b91e45"
     },
     {
      "titulo": "Confirmar dibujo y color",
      "vista": "telas/clasificar/clasificar.js",
      "junto": "ID_DIBUJO",
      "cargar": true,
      "si": [
       {
        "campo": "ENLACE_FOTO",
        "vacio": false
       },
       {
        "campo": "CLASIFICACION",
        "no": [
         "Confirmada"
        ]
       }
      ],
      "version": "555349c1a6"
     },
     {
      "titulo": "Parecidas",
      "vista": "telas/equivalentes/equivalentes.js",
      "junto": "Composición",
      "dentro": true,
      "tablas": [
       "TELAS",
       "DISENOS",
       "TECNICAS",
       "ESTADOS_TELA",
       "AJUSTES",
       "COMPOSICION",
       "FIBRAS",
       "PRODUCTOS",
       "NECESIDADES",
       "TIPOS_PRECIO",
       "BASES"
      ],
      "version": "92c68f68ef"
     },
     {
      "titulo": "Hacer oferta",
      "ir": "precio",
      "con": {
       "tela": "ID"
      }
     }
    ],
    "GUARDAR": "solo",
    "MIAS": {},
    "AYUDA": false,
    "RAPIDO": true,
    "NUEVA": {
     "ID_ESTADO": "Candidata"
    },
    "RAPIDAS": {},
    "ALTA": {
     "titulo": "Nueva tela",
     "campos": [
      "ID_DISENO",
      "COLOR",
      "REF_PROVEEDOR",
      "ID_ESTADO"
     ],
     "abrir": true,
     "nuevo": {
      "campo": "ID_DISENO",
      "titulo": "Diseño nuevo",
      "ya": "Uno que ya tengo",
      "campos": [
       "ID_DISENO.NOMBRE_DISENO",
       "ID_DISENO.ID_PROVEEDOR",
       "ID_DISENO.ID_TECNICA",
       "ID_DISENO.ANCHO",
       "ID_DISENO.GSM",
       "ID_DISENO.COSTE_INR"
      ],
      "obligatorias": [
       "ID_DISENO.ID_PROVEEDOR"
      ],
      "codigo": {
       "segun": "ID_TECNICA",
       "cifras": 3,
       "titulo": "Letras del código"
      }
     }
    },
    "DEDUCIR": {},
    "CONTEXTO": {},
    "RESUMEN": {},
    "ARRIBA": [],
    "OBLIGATORIAS": [
     "ID_DISENO",
     "COLOR"
    ],
    "TEXTO": "Tu catálogo, color por color.",
    "FILTROS": [
     "SIRVE_PARA",
     "ID_DISENO.ID_TECNICA",
     "ID_DISENO.ID_PROVEEDOR",
     "ID_DIBUJO",
     "COLORES",
     "FIBRAS",
     "ID_DISENO.ANCHO",
     "ID_DISENO.GSM",
     "COSTE_ESPANA",
     "PORTFOLIO",
     "ID_ESTADO"
    ],
    "FILAS": [
     "tela",
     "telas"
    ],
    "VACIO": "",
    "ANTIGUO": false,
    "VALORES": {
     "RUPIAS": {
      "tabla": "AJUSTES",
      "fila": "AJUSTES",
      "columna": "RUPIAS_POR_EURO"
     },
     "ARANCEL": {
      "tabla": "AJUSTES",
      "fila": "AJUSTES",
      "columna": "ARANCEL"
     }
    },
    "PROHIBIDO": [
     "CONTRASENA",
     "CUENTA",
     "DNI"
    ],
    "PERSONALIZAN": [],
    "VENTAS": {},
    "MUESTRAS": {},
    "SOLO_LEER": [],
    "ANADIR": {
     "tablas": [
      "TECNICAS",
      "FIBRAS"
     ],
     "perfiles": [
      "equipo"
     ]
    },
    "PREFERENCIAS": "",
    "_refs": {
     "TELAS": {
      "ID_DISENO": "DISENOS",
      "ID_ESTADO": "ESTADOS_TELA",
      "ID_SIMULACION": "SIMULACIONES",
      "ID_DIBUJO": "DIBUJOS",
      "ID_COLOR": "COLORES",
      "ID_COLOR_2": "COLORES"
     },
     "COMPOSICION": {
      "ID_DISENO": "DISENOS",
      "ID_FIBRA": "FIBRAS"
     },
     "INTERESES": {
      "ID_TELA": "TELAS",
      "ID_MARCA": "MARCAS"
     },
     "COMPARATIVA": {
      "ID_MARCA": "MARCAS",
      "ID_TECNICA": "TECNICAS",
      "ID_COMPETIDOR": "COMPETIDORES",
      "ID_TIPO_PRECIO": "TIPOS_PRECIO",
      "ID_DISENO": "DISENOS",
      "ID_ESTADO": "ESTADOS_COMPARATIVA"
     },
     "PRODUCTOS": {},
     "PROPUESTAS": {
      "ID_OFERTA": "OFERTAS",
      "ID_MARCA": "MARCAS",
      "ID_TELA": "TELAS"
     },
     "FACTURA_LINEAS": {
      "ID_FACTURA": "FACTURAS"
     },
     "AJUSTES": {},
     "DISENOS": {
      "ID_TECNICA": "TECNICAS",
      "ID_PROVEEDOR": "PROVEEDORES"
     },
     "ESTADOS_TELA": {},
     "SIMULACIONES": {},
     "DIBUJOS": {},
     "COLORES": {},
     "FIBRAS": {},
     "MARCAS": {
      "ID_FASE": "FASES",
      "ID_TIPO_MARCA": "TIPOS_MARCA",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_VIA": "VIAS"
     },
     "TECNICAS": {},
     "COMPETIDORES": {},
     "TIPOS_PRECIO": {},
     "ESTADOS_COMPARATIVA": {},
     "OFERTAS": {
      "ID_MARCA": "MARCAS"
     },
     "FACTURAS": {
      "ID_CONTRAPARTE": "CONTRAPARTES"
     },
     "PROVEEDORES": {
      "ID_ESTADO": "ESTADOS_PROVEEDOR",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_TIPO": "TIPOS_PROVEEDOR",
      "ID_VIA": "VIAS",
      "ID_REGION": "REGIONES",
      "ID_A_TRAVES_DE": "PROVEEDORES"
     },
     "FASES": {},
     "TIPOS_MARCA": {},
     "PRIORIDADES": {},
     "VIAS": {},
     "CONTRAPARTES": {
      "ID_MARCA": "MARCAS",
      "ID_PROVEEDOR": "PROVEEDORES"
     }
    },
    "_hay": {
     "historial_fila": true
    }
   },
   "api": [
    "historial_fila"
   ],
   "base": "LISTADO",
   "cubos": [
    "fotos"
   ]
  },
  {
   "id": "PRECIO",
   "modulo": "precio",
   "titulo": "Hacer oferta",
   "icono": "<rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"2\"/><path d=\"M8 7h8\"/><path d=\"M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18h.01M12 18h4\"/>",
   "web": "telas/secciones/precio.js",
   "version": "33f46b223e",
   "perfiles": [
    "equipo"
   ],
   "config": {
    "_hay": {
     "telas_precios_reunion": true,
     "oferta_guardar": true,
     "oferta_quitar": true,
     "oferta_idioma": true,
     "oferta_pedido": true,
     "oferta_pedido_quitar": true
    }
   },
   "api": [
    "telas_precios_reunion",
    "oferta_guardar",
    "oferta_quitar",
    "oferta_idioma",
    "oferta_pedido",
    "oferta_pedido_quitar"
   ]
  },
  {
   "id": "CATALOGO",
   "modulo": "catalogo5",
   "titulo": "Catálogo",
   "icono": "<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/>",
   "web": "telas/secciones/catalogo.js",
   "version": "c3ff93874f",
   "perfiles": [
    "equipo"
   ],
   "config": {},
   "api": [
    "catalogo_telas",
    "reunion_marcas",
    "reunion_empezar",
    "reunion_ver",
    "reunion_ensenar",
    "reunion_dejar_entrar",
    "reunion_repasar",
    "reunion_acabar",
    "reunion_apuntar",
    "reunion_guardar",
    "reunion_pendiente",
    "reunion_mensaje",
    "reunion_mensaje_guardar",
    "telas_recomendar",
    "telas_enlaces"
   ]
  },
  {
   "id": "SEGUIMIENTO",
   "modulo": "listado",
   "titulo": "Historial",
   "icono": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><path d=\"M8 9l2 2 4-4M8 15h8\"/>",
   "web": "nucleo/secciones/listado.js",
   "version": "364c5e702e",
   "perfiles": "todos",
   "config": {
    "TABLA": "SEGUIMIENTO",
    "CLAVE": "ID",
    "CODIGO": "ID",
    "NOMBRE": "DETALLE",
    "COLUMNAS": [
     "DETALLE",
     "COMO",
     "CON_QUIEN",
     "FECHA"
    ],
    "DETALLE": [
     "CON_QUIEN",
     "FECHA"
    ],
    "ORDEN": "-FECHA",
    "FILTRO": [
     {
      "o": [
       [
        {
         "campo": "ID_ESTADO",
         "es": [
          "Hecha",
          "Descartada"
         ]
        }
       ],
       [
        {
         "campo": "ID_TIPO",
         "es": [
          "Nota"
         ]
        }
       ]
      ]
     }
    ],
    "BUSCAR": [],
    "CAMPOS": {
     "CON_QUIEN": {
      "titulo": "Con quién",
      "grupos": {
       "ID_MARCA": "Marcas",
       "ID_PROVEEDOR": "Proveedores",
       "ID_OTRO": "Otros"
      },
      "primero": [
       "ID_MARCA",
       "ID_PROVEEDOR",
       "ID_OTRO"
      ]
     },
     "ID_TIPO": {
      "titulo": "Tipo",
      "comun": [
       "Tarea"
      ]
     },
     "ID_TEMA": {
      "titulo": "Área",
      "genero": "f"
     },
     "ID_FORMATO": {
      "titulo": "Formato"
     },
     "ID_MARCA": {
      "titulo": "Marca"
     },
     "ID_PROVEEDOR": {
      "titulo": "Proveedor"
     },
     "ID_OTRO": {
      "titulo": "Otro contacto"
     },
     "DETALLE": {
      "titulo": "Qué pasó",
      "tipo": "nota",
      "mayuscula": true
     },
     "COMO": {
      "titulo": "Tipo",
      "primero": [
       "ID_FORMATO",
       "ID_TIPO"
      ],
      "comun": [
       "Tarea"
      ]
     },
     "ID_ESTADO": {
      "titulo": "Estado",
      "comun": [
       "Pendiente"
      ],
      "colores": {
       "En curso": "info",
       "Esperando respuesta": "medio",
       "Hecha": "bien",
       "Descartada": "apagado"
      }
     },
     "NOTAS": {
      "titulo": "Notas y enlaces",
      "tipo": "nota",
      "aparte": {
       "titulo": "El cliente, en el iPad",
       "icono": "<path d=\"M12 20.3 4.6 13a4.7 4.7 0 0 1 6.6-6.7l.8.8.8-.8A4.7 4.7 0 0 1 19.4 13z\"/>"
      }
     }
    },
    "FICHA": [
     {
      "titulo": "",
      "campos": [
       "ID_ESTADO",
       "FECHA",
       "DETALLE",
       "ID_TIPO",
       "ID_TEMA",
       "ID_FORMATO",
       "NOTAS"
      ]
     },
     {
      "titulo": "Con quién",
      "campos": [
       "ID_MARCA",
       "ID_PROVEEDOR",
       "ID_OTRO"
      ]
     }
    ],
    "RELACIONADOS": [],
    "VISTAS": [
     {
      "id": "TODO",
      "titulo": "Todo",
      "texto": "Lo hecho y las notas, de lo último a lo primero. Lo que queda por hacer está en Hoy.",
      "orden": "-FECHA"
     },
     {
      "id": "NOTAS",
      "titulo": "Notas",
      "texto": "Lo que has apuntado para no olvidarlo.",
      "filas": [
       "nota",
       "notas"
      ],
      "filtro": [
       {
        "campo": "ID_TIPO",
        "es": "Nota"
       }
      ],
      "orden": "-FECHA"
     },
     {
      "id": "AREA",
      "titulo": "Por área",
      "texto": "Lo hecho y las notas, separado por área.",
      "agrupar": "ID_TEMA",
      "orden": "-FECHA",
      "oculta": true
     },
     {
      "id": "REUNIONES",
      "titulo": "Reuniones",
      "texto": "Las reuniones que has tenido: con quién y cuándo.",
      "filas": [
       "reunión",
       "reuniones"
      ],
      "filtro": [
       {
        "campo": "ID_TIPO",
        "es": "Reunión"
       }
      ],
      "orden": "-FECHA",
      "oculta": true
     }
    ],
    "AVISOS": [],
    "EDITAR": [
     "FECHA",
     "ID_TIPO",
     "ID_ESTADO",
     "ID_TEMA",
     "ID_FORMATO",
     "DETALLE",
     "NOTAS",
     "ID_MARCA",
     "ID_PROVEEDOR",
     "ID_OTRO"
    ],
    "CREAR": true,
    "NUEVO_ID": "",
    "BORRAR": {},
    "ACCIONES": [],
    "GUARDAR": "solo",
    "MIAS": {},
    "AYUDA": false,
    "RAPIDO": true,
    "NUEVA": {
     "ID_TIPO": "Nota",
     "FECHA": "hoy"
    },
    "RAPIDAS": {},
    "ALTA": {
     "titulo": "Apuntar una nota",
     "campos": [
      "DETALLE",
      "CON_QUIEN",
      "FECHA",
      "ID_TEMA"
     ],
     "mas": [
      "ID_TIPO",
      "ID_FORMATO",
      "NOTAS"
     ]
    },
    "DEDUCIR": {
     "ID_TEMA": {
      "ID_MARCA": "Clientes",
      "ID_PROVEEDOR": "Proveedores"
     }
    },
    "CONTEXTO": {
     "campo": "CON_QUIEN",
     "notas": "NOTAS",
     "hecho": [
      {
       "o": [
        {
         "campo": "ID_ESTADO",
         "es": [
          "Hecha"
         ]
        },
        {
         "campo": "ID_TIPO",
         "es": [
          "Nota"
         ]
        }
       ]
      }
     ],
     "de": {
      "ID_MARCA": {
       "tabla": "MARCAS",
       "seccion": "marcas",
       "sub": [
        "CIUDAD",
        "QUE_FABRICAN"
       ],
       "chips": [
        {
         "campo": "ID_FASE",
         "sinNumero": true
        },
        {
         "campo": "ID_PRIORIDAD",
         "antes": "Prioridad"
        }
       ],
       "nota": "NOTA",
       "lineas": [
        {
         "titulo": "Buscan",
         "tabla": "NECESIDADES",
         "campo": "ID_MARCA",
         "columnas": [
          "MATERIAL",
          {
           "campo": "PAGAN_HOY",
           "antes": "pagan hoy",
           "despues": " €/m"
          },
          {
           "campo": "PRECIO_OBJETIVO",
           "antes": "objetivo",
           "despues": " €/m"
          }
         ]
        },
        {
         "titulo": "Hablar con",
         "tabla": "PERSONAS",
         "campo": "ID_MARCA",
         "columnas": [
          "NOMBRE",
          "CARGO",
          "TELEFONO"
         ]
        }
       ]
      },
      "ID_PROVEEDOR": {
       "tabla": "PROVEEDORES",
       "seccion": "proveedores",
       "sub": [
        "ZONA",
        "QUE_TIENEN"
       ],
       "chips": [
        {
         "campo": "ID_ESTADO",
         "sinNumero": true
        },
        {
         "campo": "ID_PRIORIDAD",
         "antes": "Prioridad"
        }
       ],
       "nota": "OJO",
       "lineas": [
        {
         "titulo": "Hablar con",
         "tabla": "PERSONAS",
         "campo": "ID_PROVEEDOR",
         "columnas": [
          "NOMBRE",
          "CARGO",
          "TELEFONO"
         ]
        }
       ]
      }
     }
    },
    "RESUMEN": {},
    "ARRIBA": [],
    "OBLIGATORIAS": [
     "DETALLE"
    ],
    "TEXTO": "Lo que ya has hecho y tus notas, de lo último a lo primero. Lo que queda por hacer está en Hoy.",
    "FILTROS": [],
    "FILAS": [
     "apunte",
     "apuntes"
    ],
    "VACIO": "Aún no has cerrado nada ni apuntado notas.",
    "ANTIGUO": true,
    "VALORES": {},
    "PROHIBIDO": [
     "CONTRASENA",
     "CUENTA",
     "DNI"
    ],
    "PERSONALIZAN": [],
    "VENTAS": {},
    "MUESTRAS": {},
    "SOLO_LEER": [],
    "ANADIR": {
     "tablas": [
      "TEMAS",
      "FORMATOS"
     ],
     "perfiles": [
      "equipo"
     ]
    },
    "PREFERENCIAS": "",
    "_refs": {
     "SEGUIMIENTO": {
      "ID_TIPO": "TIPOS_SEGUIMIENTO",
      "ID_TEMA": "TEMAS",
      "ID_ESTADO": "ESTADOS_TAREA",
      "ID_FORMATO": "FORMATOS",
      "ID_MARCA": "MARCAS",
      "ID_PROVEEDOR": "PROVEEDORES",
      "ID_OTRO": "OTROS_CONTACTOS"
     },
     "MARCAS": {
      "ID_FASE": "FASES",
      "ID_TIPO_MARCA": "TIPOS_MARCA",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_VIA": "VIAS"
     },
     "NECESIDADES": {
      "ID_MARCA": "MARCAS",
      "ID_IMPORTAN": "SI_NO",
      "ID_ANTICIPO": "SI_NO"
     },
     "PERSONAS": {
      "ID_MARCA": "MARCAS",
      "ID_PROVEEDOR": "PROVEEDORES"
     },
     "PROVEEDORES": {
      "ID_ESTADO": "ESTADOS_PROVEEDOR",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_TIPO": "TIPOS_PROVEEDOR",
      "ID_VIA": "VIAS",
      "ID_REGION": "REGIONES",
      "ID_A_TRAVES_DE": "PROVEEDORES"
     },
     "TIPOS_SEGUIMIENTO": {},
     "TEMAS": {},
     "ESTADOS_TAREA": {},
     "FORMATOS": {},
     "OTROS_CONTACTOS": {},
     "FASES": {},
     "TIPOS_MARCA": {},
     "PRIORIDADES": {},
     "VIAS": {},
     "SI_NO": {},
     "ESTADOS_PROVEEDOR": {},
     "TIPOS_PROVEEDOR": {},
     "REGIONES": {}
    },
    "_hay": {
     "historial_fila": true
    }
   },
   "api": [
    "historial_fila"
   ],
   "base": "LISTADO"
  },
  {
   "id": "PROVEEDORES",
   "modulo": "listado",
   "titulo": "Proveedores",
   "icono": "<path d=\"M3 7l9-4 9 4v10l-9 4-9-4z\"/><path d=\"M3 7l9 4 9-4M12 11v10\"/>",
   "web": "nucleo/secciones/listado.js",
   "version": "364c5e702e",
   "perfiles": [
    "equipo"
   ],
   "config": {
    "TABLA": "PROVEEDORES",
    "CLAVE": "ID",
    "CODIGO": "ID",
    "NOMBRE": "NOMBRE",
    "COLUMNAS": [
     "NOMBRE",
     "ID_ESTADO",
     "CATALOGO",
     "PROXIMO_PASO",
     "FECHA_PASO"
    ],
    "DETALLE": [
     "ID_ESTADO",
     "ZONA",
     "PROXIMO_PASO"
    ],
    "ORDEN": "NOMBRE",
    "FILTRO": [],
    "BUSCAR": [],
    "CAMPOS": {
     "NOMBRE": {
      "titulo": "Proveedor",
      "privado": true
     },
     "ID_ESTADO": {
      "titulo": "Fase",
      "genero": "f",
      "colores": {
       "Aprobado": "bien",
       "Muestras pedidas": "medio",
       "Visitar en persona": "info",
       "En pausa": "apagado",
       "Descartado": "apagado"
      }
     },
     "ID_PRIORIDAD": {
      "titulo": "Prioridad",
      "genero": "f"
     },
     "ID_TIPO": {
      "titulo": "Tipo"
     },
     "ID_REGION": {
      "titulo": "Región"
     },
     "ID_VIA": {
      "titulo": "Primer contacto por",
      "nombres": {
       "IG": "Instagram"
      }
     },
     "ZONA": {
      "titulo": "Ciudad / zona"
     },
     "ID_A_TRAVES_DE": {
      "titulo": "Se compra a través de",
      "privado": true,
      "ayuda": "El intermediario, si no le compras directo."
     },
     "QUE_TIENEN": {
      "titulo": "Qué tienen"
     },
     "BASES": {
      "titulo": "Bases (algodón, lino…)"
     },
     "ANCHO": {
      "titulo": "Ancho (cm)"
     },
     "PESO": {
      "titulo": "Peso (g/m²)"
     },
     "PEDIDO_MINIMO": {
      "titulo": "Pedido mínimo (m)"
     },
     "PRECIO_30": {
      "titulo": "Precio a 30 m (₹/m, sin envío)",
      "privado": true,
      "valida": "cifra"
     },
     "PRECIO_100": {
      "titulo": "Precio a 100 m (₹/m, sin envío)",
      "privado": true,
      "valida": "cifra"
     },
     "MUESTRAS": {
      "titulo": "Muestras (coste)"
     },
     "PLAZO": {
      "titulo": "Plazo de producción"
     },
     "ENVIA_ESPANA": {
      "titulo": "¿Envía a España?"
     },
     "OJO": {
      "titulo": "A tener en cuenta"
     },
     "WEB": {
      "tipo": "enlace"
     },
     "CARPETA": {
      "titulo": "Carpeta en Drive",
      "tipo": "enlace"
     },
     "NOTAS": {
      "tipo": "nota",
      "titulo": "Notas"
     },
     "N_DISENOS": {
      "titulo": "Diseños",
      "de": {
       "tabla": "DISENOS",
       "campo": "ID_PROVEEDOR"
      },
      "palabras": [
       "diseño",
       "diseños"
      ]
     },
     "N_TELAS": {
      "titulo": "Telas",
      "palabras": [
       "tela",
       "telas",
       "Ninguna tela"
      ],
      "ayuda": "Cada color de un diseño es una tela.",
      "de": {
       "tabla": "TELAS",
       "campo": "ID_DISENO.ID_PROVEEDOR"
      }
     },
     "CATALOGO": {
      "titulo": "Catálogo",
      "plantilla": "{N_DISENOS}[ y {N_TELAS}]"
     },
     "PROXIMO_PASO": {
      "titulo": "Próximo paso",
      "de": {
       "tabla": "SEGUIMIENTO",
       "campo": "ID_PROVEEDOR",
       "filtro": [
        {
         "campo": "ID_ESTADO",
         "no": [
          "Hecha",
          "Descartada"
         ]
        },
        {
         "campo": "ID_TIPO",
         "no": [
          "Nota"
         ]
        }
       ],
       "orden": "FECHA",
       "columna": "DETALLE"
      },
      "ir": {
       "seccion": "hoy",
       "texto": "en su tarea"
      },
      "siVacio": "Sin nada pendiente"
     },
     "FECHA_PASO": {
      "titulo": "Cuándo",
      "tipo": "fecha",
      "de": {
       "tabla": "SEGUIMIENTO",
       "campo": "ID_PROVEEDOR",
       "filtro": [
        {
         "campo": "ID_ESTADO",
         "no": [
          "Hecha",
          "Descartada"
         ]
        },
        {
         "campo": "ID_TIPO",
         "no": [
          "Nota"
         ]
        }
       ],
       "orden": "FECHA",
       "columna": "FECHA"
      },
      "ir": {
       "seccion": "hoy",
       "texto": "en su tarea"
      }
     },
     "DIRECCION": {
      "titulo": "Dirección"
     }
    },
    "FICHA": [
     {
      "titulo": "En qué punto está",
      "campos": [
       "ID_ESTADO",
       "ID_PRIORIDAD",
       "CATALOGO",
       "PROXIMO_PASO",
       "FECHA_PASO",
       "ID_A_TRAVES_DE"
      ]
     },
     {
      "titulo": "Qué tienen",
      "campos": [
       "QUE_TIENEN",
       "BASES",
       "ANCHO",
       "PESO",
       "PEDIDO_MINIMO",
       "PRECIO_30",
       "PRECIO_100",
       "MUESTRAS",
       "PLAZO",
       "ENVIA_ESPANA",
       "OJO"
      ]
     },
     {
      "titulo": "El proveedor",
      "campos": [
       "ZONA",
       "ID_REGION",
       "ID_TIPO",
       "ID_VIA",
       "DIRECCION",
       "WEB",
       "CARPETA",
       "NOTAS"
      ]
     }
    ],
    "RELACIONADOS": [
     {
      "titulo": "Sus diseños",
      "tabla": "DISENOS",
      "campo": "ID_PROVEEDOR",
      "con": "ID",
      "codigo": "ID",
      "nombre": "ID_TECNICA",
      "columnas": [
       "ID_TECNICA",
       "ANCHO",
       "GSM",
       "N_COLORES",
       "COSTE_INR"
      ],
      "campos": {
       "ID_TECNICA": {
        "titulo": "Técnica"
       },
       "GSM": {
        "titulo": "Peso (g/m²)",
        "unidad": "g/m²",
        "valida": "cifra"
       },
       "COSTE_INR": {
        "titulo": "Coste (sin envío)",
        "tipo": "numero",
        "unidad": "₹/m",
        "valida": "mas0"
       },
       "N_COLORES": {
        "titulo": "Colores",
        "de": {
         "tabla": "TELAS",
         "campo": "ID_DISENO"
        },
        "palabras": [
         "color",
         "colores"
        ]
       },
       "ID": {
        "titulo": "Código (como BOR-005)",
        "valida": "codigo"
       },
       "ANCHO": {
        "titulo": "Ancho (cm)",
        "unidad": "cm",
        "valida": "cifra"
       }
      },
      "editar": [
       "ID_TECNICA",
       "ANCHO",
       "GSM",
       "COSTE_INR"
      ],
      "crear": true,
      "quitar": true,
      "alta": [
       "ID",
       "ID_TECNICA",
       "ANCHO",
       "GSM",
       "COSTE_INR"
      ],
      "obligatorias": [
       "ID",
       "ID_TECNICA"
      ],
      "filas": [
       "diseño",
       "diseños"
      ],
      "id": "{ID}"
     },
     {
      "titulo": "Proveedores a los que compras a través de él",
      "siHay": true,
      "tabla": "PROVEEDORES",
      "seccion": "proveedores",
      "campo": "ID_A_TRAVES_DE",
      "con": "ID",
      "codigo": "ID",
      "nombre": "NOMBRE",
      "columnas": [
       "NOMBRE",
       "ID_ESTADO"
      ],
      "campos": {
       "ID_ESTADO": {
        "titulo": "Fase"
       }
      }
     },
     {
      "titulo": "Personas de contacto",
      "tabla": "PERSONAS",
      "campo": "ID_PROVEEDOR",
      "con": "ID",
      "columnas": [
       "NOMBRE",
       "CARGO",
       "TELEFONO",
       "EMAIL"
      ],
      "nombre": "NOMBRE",
      "campos": {
       "EMAIL": {
        "tipo": "email",
        "valida": true
       },
       "TELEFONO": {
        "titulo": "Teléfono / WhatsApp",
        "tipo": "telefono"
       }
      },
      "editar": true,
      "crear": true,
      "quitar": true,
      "obligatorias": [
       "NOMBRE"
      ],
      "filas": [
       "persona de contacto",
       "personas de contacto"
      ]
     },
     {
      "titulo": "Su seguimiento",
      "max": 5,
      "tabla": "SEGUIMIENTO",
      "seccion": [
       {
        "id": "hoy",
        "si": [
         {
          "campo": "ID_ESTADO",
          "no": [
           "Hecha",
           "Descartada"
          ]
         },
         {
          "campo": "ID_TIPO",
          "no": [
           "Nota"
          ]
         }
        ]
       },
       "seguimiento"
      ],
      "campo": "ID_PROVEEDOR",
      "con": "ID",
      "orden": "-FECHA",
      "columnas": [
       "FECHA",
       "ID_TIPO",
       "DETALLE",
       "ID_ESTADO"
      ],
      "codigo": "ID",
      "nombre": "DETALLE",
      "campos": {
       "ID_TIPO": {
        "titulo": "Tipo"
       },
       "ID_ESTADO": {
        "titulo": "Estado",
        "colores": {
         "En curso": "info",
         "Esperando respuesta": "medio",
         "Hecha": "bien",
         "Descartada": "apagado"
        }
       }
      },
      "nueva": {
       "titulo": "Nueva tarea",
       "seccion": "hoy",
       "poner": {
        "ID_PROVEEDOR": "ID"
       }
      }
     }
    ],
    "VISTAS": [
     {
      "id": "ACTIVOS",
      "titulo": "En marcha",
      "texto": "Los proveedores con los que trabajas, hablas o quieres contactar (sin los que están en pausa o descartados).",
      "filtro": [
       {
        "campo": "ID_ESTADO",
        "no": [
         "En pausa",
         "Descartado"
        ]
       }
      ]
     },
     {
      "id": "TABLERO",
      "titulo": "Por fase",
      "texto": "Tus proveedores en columnas, según cómo va cada uno.",
      "tablero": {
       "campo": "ID_ESTADO"
      }
     },
     {
      "id": "TODOS",
      "titulo": "Todos",
      "texto": "Todos, también los que están en pausa o descartados, por fase.",
      "agrupar": "ID_ESTADO"
     }
    ],
    "AVISOS": [
     {
      "id": "PASO_PASADO",
      "titulo": "Próximo paso con la fecha pasada",
      "nivel": "alto",
      "si": [
       {
        "campo": "ID_ESTADO",
        "no": [
         "En pausa",
         "Descartado"
        ]
       },
       {
        "campo": "FECHA_PASO",
        "hasta": -1
       }
      ]
     },
     {
      "id": "ALTA_SIN_CONTACTAR",
      "titulo": "Prioridad alta sin contactar",
      "nivel": "medio",
      "si": [
       {
        "campo": "ID_PRIORIDAD",
        "es": "Alta"
       },
       {
        "campo": "ID_ESTADO",
        "es": [
         "Por contactar"
        ]
       }
      ]
     }
    ],
    "EDITAR": [
     "NOMBRE",
     "ID_ESTADO",
     "ID_PRIORIDAD",
     "ID_A_TRAVES_DE",
     "QUE_TIENEN",
     "BASES",
     "ANCHO",
     "PESO",
     "PEDIDO_MINIMO",
     "PRECIO_30",
     "PRECIO_100",
     "MUESTRAS",
     "PLAZO",
     "ENVIA_ESPANA",
     "OJO",
     "ZONA",
     "ID_REGION",
     "ID_TIPO",
     "ID_VIA",
     "DIRECCION",
     "WEB",
     "CARPETA",
     "NOTAS"
    ],
    "CREAR": true,
    "NUEVO_ID": "",
    "BORRAR": {
     "con": [
      {
       "tabla": "PERSONAS",
       "campo": "ID_PROVEEDOR",
       "filas": [
        "persona de contacto",
        "personas de contacto"
       ]
      }
     ],
     "bloquean": [
      {
       "tabla": "DISENOS",
       "campo": "ID_PROVEEDOR",
       "filas": [
        "diseño",
        "diseños"
       ]
      },
      {
       "tabla": "SEGUIMIENTO",
       "campo": "ID_PROVEEDOR",
       "filas": [
        "cosa en su seguimiento",
        "cosas en su seguimiento"
       ]
      },
      {
       "tabla": "PROVEEDORES",
       "campo": "ID_A_TRAVES_DE",
       "filas": [
        "proveedor que le compras a través de él",
        "proveedores que le compras a través de él"
       ]
      }
     ],
     "texto": "Si ya no trabajas con él, ponlo en Descartado: sigue en «Todos».",
     "sino": {
      "titulo": "Poner en Descartado",
      "poner": {
       "ID_ESTADO": "Descartado"
      },
      "hecho": "Está en Descartado: lo encontrarás en «Todos»."
     }
    },
    "ACCIONES": [],
    "GUARDAR": "solo",
    "MIAS": {},
    "AYUDA": false,
    "RAPIDO": true,
    "NUEVA": {
     "ID_ESTADO": "Por contactar"
    },
    "RAPIDAS": {},
    "ALTA": {
     "titulo": "Nuevo proveedor",
     "campos": [
      "NOMBRE",
      "ID_ESTADO",
      "ZONA",
      "ID_TIPO",
      "QUE_TIENEN"
     ],
     "mas": [
      "ID_PRIORIDAD",
      "ID_REGION",
      "ID_VIA",
      "ID_A_TRAVES_DE",
      "WEB"
     ],
     "abrir": true
    },
    "DEDUCIR": {},
    "CONTEXTO": {},
    "RESUMEN": {
     "cifras": [
      {
       "tabla": "TELAS",
       "si": [
        {
         "campo": "ID_ESTADO",
         "no": [
          "Descartada"
         ]
        }
       ],
       "filas": [
        "tela",
        "telas"
       ]
      },
      {
       "tabla": "TELAS",
       "si": [
        {
         "campo": "ID_ESTADO",
         "no": [
          "Descartada"
         ]
        },
        {
         "campo": "ID_DISENO.ID_PROVEEDOR",
         "vacio": true
        }
       ],
       "filas": [
        "sin proveedor",
        "sin proveedor"
       ]
      }
     ],
     "texto": "Cada color de un diseño es una tela."
    },
    "ARRIBA": [],
    "OBLIGATORIAS": [
     "NOMBRE"
    ],
    "TEXTO": "Talleres, fábricas y plataformas de la India. Su nombre nunca se enseña a un cliente.",
    "FILTROS": [],
    "FILAS": [
     "proveedor",
     "proveedores"
    ],
    "VACIO": "",
    "ANTIGUO": false,
    "VALORES": {},
    "PROHIBIDO": [
     "CONTRASENA",
     "CUENTA",
     "DNI"
    ],
    "PERSONALIZAN": [],
    "VENTAS": {},
    "MUESTRAS": {},
    "SOLO_LEER": [],
    "ANADIR": {
     "tablas": [
      "REGIONES",
      "TIPOS_PROVEEDOR",
      "VIAS"
     ],
     "perfiles": [
      "equipo"
     ]
    },
    "PREFERENCIAS": "",
    "_refs": {
     "PROVEEDORES": {
      "ID_ESTADO": "ESTADOS_PROVEEDOR",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_TIPO": "TIPOS_PROVEEDOR",
      "ID_VIA": "VIAS",
      "ID_REGION": "REGIONES",
      "ID_A_TRAVES_DE": "PROVEEDORES"
     },
     "DISENOS": {
      "ID_TECNICA": "TECNICAS",
      "ID_PROVEEDOR": "PROVEEDORES"
     },
     "TELAS": {
      "ID_DISENO": "DISENOS",
      "ID_ESTADO": "ESTADOS_TELA",
      "ID_SIMULACION": "SIMULACIONES",
      "ID_DIBUJO": "DIBUJOS",
      "ID_COLOR": "COLORES",
      "ID_COLOR_2": "COLORES"
     },
     "SEGUIMIENTO": {
      "ID_TIPO": "TIPOS_SEGUIMIENTO",
      "ID_TEMA": "TEMAS",
      "ID_ESTADO": "ESTADOS_TAREA",
      "ID_FORMATO": "FORMATOS",
      "ID_MARCA": "MARCAS",
      "ID_PROVEEDOR": "PROVEEDORES",
      "ID_OTRO": "OTROS_CONTACTOS"
     },
     "PERSONAS": {
      "ID_MARCA": "MARCAS",
      "ID_PROVEEDOR": "PROVEEDORES"
     },
     "ESTADOS_PROVEEDOR": {},
     "PRIORIDADES": {},
     "TIPOS_PROVEEDOR": {},
     "VIAS": {},
     "REGIONES": {},
     "TECNICAS": {},
     "ESTADOS_TELA": {},
     "SIMULACIONES": {},
     "DIBUJOS": {},
     "COLORES": {},
     "TIPOS_SEGUIMIENTO": {},
     "TEMAS": {},
     "ESTADOS_TAREA": {},
     "FORMATOS": {},
     "MARCAS": {
      "ID_FASE": "FASES",
      "ID_TIPO_MARCA": "TIPOS_MARCA",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_VIA": "VIAS"
     },
     "OTROS_CONTACTOS": {},
     "FASES": {},
     "TIPOS_MARCA": {}
    },
    "_hay": {
     "historial_fila": true
    }
   },
   "api": [
    "historial_fila"
   ],
   "base": "LISTADO"
  },
  {
   "id": "FERIAS",
   "modulo": "listado",
   "titulo": "Ferias",
   "icono": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/>",
   "web": "nucleo/secciones/listado.js",
   "version": "364c5e702e",
   "perfiles": [
    "equipo"
   ],
   "config": {
    "TABLA": "FERIAS",
    "CLAVE": "ID",
    "CODIGO": "ID",
    "NOMBRE": "NOMBRE",
    "COLUMNAS": [
     "NOMBRE",
     "CIUDAD",
     "FECHA_INICIO",
     "ID_PRIORIDAD",
     "VOY"
    ],
    "DETALLE": [
     "CIUDAD",
     "FECHA_INICIO"
    ],
    "ORDEN": "FECHA_INICIO",
    "FILTRO": [],
    "BUSCAR": [],
    "CAMPOS": {
     "NOMBRE": {
      "titulo": "Feria"
     },
     "CIUDAD": {
      "titulo": "Dónde"
     },
     "FECHA_INICIO": {
      "titulo": "Empieza",
      "tipo": "fecha",
      "fin": "FECHA_FIN",
      "columna": "Cuándo"
     },
     "FECHA_FIN": {
      "titulo": "Termina",
      "tipo": "fecha"
     },
     "PARA_QUE": {
      "titulo": "Para qué",
      "tipo": "nota"
     },
     "ID_PRIORIDAD": {
      "titulo": "Prioridad",
      "genero": "f"
     },
     "VOY": {
      "titulo": "¿Vas?",
      "opciones": [
       "Sí",
       "No"
      ],
      "colores": {
       "Sí": "bien",
       "No": "apagado"
      },
      "enBlanco": true,
      "sin": "Sin decidir"
     },
     "CONFIRMADA": {
      "titulo": "Fecha confirmada",
      "opciones": [
       "Sí",
       "No"
      ]
     },
     "NOTAS": {
      "titulo": "Notas",
      "tipo": "nota"
     }
    },
    "FICHA": [
     {
      "titulo": "¿Vas?",
      "campos": [
       "VOY"
      ]
     },
     {
      "titulo": "Cuándo y dónde",
      "campos": [
       "FECHA_INICIO",
       "FECHA_FIN",
       "CONFIRMADA",
       "CIUDAD"
      ]
     },
     {
      "titulo": "Para qué",
      "campos": [
       "PARA_QUE",
       "ID_PRIORIDAD",
       "NOTAS"
      ]
     }
    ],
    "RELACIONADOS": [],
    "VISTAS": [
     {
      "id": "PROXIMAS",
      "titulo": "Próximas",
      "texto": "Las que vienen, de la más cercana a la más lejana. 45 días antes de cada una te pregunto si vas.",
      "filtro": [
       {
        "o": [
         [
          {
           "campo": "FECHA_FIN",
           "desde": 0
          }
         ],
         [
          {
           "campo": "FECHA_FIN",
           "vacio": true
          },
          {
           "campo": "FECHA_INICIO",
           "desde": 0
          }
         ]
        ]
       }
      ],
      "orden": "FECHA_INICIO"
     },
     {
      "id": "SIN_FECHA",
      "titulo": "Sin fecha",
      "texto": "Las que aún no tienen fecha: no te aviso hasta que la tengan.",
      "filtro": [
       {
        "campo": "FECHA_INICIO",
        "vacio": true
       }
      ],
      "orden": "NOMBRE"
     },
     {
      "id": "TODAS",
      "titulo": "Todas",
      "texto": "Todas las ferias; las que ya han pasado, plegadas al final.",
      "orden": "FECHA_INICIO",
      "plegar": {
       "titulo": "Ya pasadas",
       "si": [
        {
         "campo": "FECHA_INICIO",
         "hasta": -1
        }
       ]
      }
     }
    ],
    "AVISOS": [
     {
      "id": "DECIDIR",
      "titulo": "Decide si vas",
      "texto": "Empieza en 45 días o menos y aún no has dicho si vas.",
      "nivel": "medio",
      "dias": 45,
      "si": [
       {
        "campo": "VOY",
        "vacio": true
       },
       {
        "campo": "FECHA_INICIO",
        "desde": 0,
        "hasta": "dias"
       }
      ]
     },
     {
      "id": "SIN_CONFIRMAR",
      "titulo": "Fecha sin confirmar",
      "nivel": "info",
      "si": [
       {
        "campo": "CONFIRMADA",
        "es": "No"
       },
       {
        "campo": "FECHA_INICIO",
        "desde": 0
       }
      ]
     }
    ],
    "EDITAR": true,
    "CREAR": true,
    "NUEVO_ID": "",
    "BORRAR": {
     "con": []
    },
    "ACCIONES": [],
    "GUARDAR": "solo",
    "MIAS": {},
    "AYUDA": false,
    "RAPIDO": true,
    "NUEVA": {},
    "RAPIDAS": {},
    "ALTA": {
     "titulo": "Nueva feria",
     "campos": [
      "NOMBRE",
      "CIUDAD",
      "FECHA_INICIO",
      "FECHA_FIN"
     ],
     "abrir": true
    },
    "DEDUCIR": {},
    "CONTEXTO": {},
    "RESUMEN": {},
    "ARRIBA": [],
    "OBLIGATORIAS": [
     "NOMBRE"
    ],
    "TEXTO": "Las ferias a las que puedes ir. 45 días antes de cada una te pregunto si vas.",
    "FILTROS": [],
    "FILAS": [
     "feria",
     "ferias"
    ],
    "VACIO": "Aún no hay ferias. Con «Añadir» apuntas la primera.",
    "ANTIGUO": false,
    "VALORES": {},
    "PROHIBIDO": [
     "CONTRASENA",
     "CUENTA",
     "DNI"
    ],
    "PERSONALIZAN": [],
    "VENTAS": {},
    "MUESTRAS": {},
    "SOLO_LEER": [],
    "ANADIR": {},
    "PREFERENCIAS": "",
    "_refs": {
     "FERIAS": {
      "ID_PRIORIDAD": "PRIORIDADES"
     },
     "PRIORIDADES": {}
    },
    "_hay": {
     "historial_fila": true
    }
   },
   "api": [
    "historial_fila"
   ],
   "base": "LISTADO",
   "cifra": {
    "tabla": "FERIAS",
    "donde": {},
    "si": [
     {
      "campo": "VOY",
      "vacio": true
     },
     {
      "campo": "FECHA_INICIO",
      "desde": 0,
      "hasta": "dias"
     }
    ],
    "dias": 45,
    "directo": [],
    "que": "por decidir"
   }
  },
  {
   "id": "DOCUMENTOS",
   "modulo": "listado",
   "titulo": "Documentos",
   "icono": "<path d=\"M6 3h8l4 4v14H6z\"/><path d=\"M14 3v4h4M9 12h6M9 16h6\"/>",
   "web": "nucleo/secciones/listado.js",
   "version": "364c5e702e",
   "perfiles": [
    "equipo"
   ],
   "config": {
    "TABLA": "DOCUMENTOS",
    "CLAVE": "ID",
    "CODIGO": "ID",
    "NOMBRE": "NOMBRE",
    "COLUMNAS": [
     "NOMBRE",
     "PARA_QUE",
     "ENLACE"
    ],
    "DETALLE": [
     "PARA_QUE",
     "ENLACE"
    ],
    "ORDEN": "",
    "FILTRO": [],
    "BUSCAR": [],
    "CAMPOS": {
     "TEMA": {
      "titulo": "Tema"
     },
     "NOMBRE": {
      "titulo": "Documento"
     },
     "PARA_QUE": {
      "titulo": "Para qué sirve"
     },
     "ENLACE": {
      "titulo": "Dónde está",
      "tipo": "enlace"
     }
    },
    "FICHA": [
     {
      "titulo": "Qué es",
      "campos": [
       "TEMA",
       "PARA_QUE",
       "ENLACE"
      ]
     }
    ],
    "RELACIONADOS": [],
    "VISTAS": [
     {
      "id": "TODOS",
      "titulo": "Todos",
      "texto": "Todos, por nombre.",
      "orden": "NOMBRE"
     },
     {
      "id": "TEMA",
      "titulo": "Por tema",
      "texto": "Dónde está cada cosa, por tema.",
      "agrupar": "TEMA",
      "sueltos": "Otros"
     }
    ],
    "AVISOS": [],
    "EDITAR": true,
    "CREAR": true,
    "NUEVO_ID": "",
    "BORRAR": {
     "con": []
    },
    "ACCIONES": [],
    "GUARDAR": "solo",
    "MIAS": {},
    "AYUDA": false,
    "RAPIDO": true,
    "NUEVA": {},
    "RAPIDAS": {},
    "ALTA": {
     "titulo": "Nuevo documento",
     "campos": [
      "NOMBRE",
      "TEMA",
      "ENLACE"
     ],
     "abrir": true
    },
    "DEDUCIR": {},
    "CONTEXTO": {},
    "RESUMEN": {},
    "ARRIBA": [],
    "OBLIGATORIAS": [
     "NOMBRE"
    ],
    "TEXTO": "Dónde está cada cosa de tu negocio.",
    "FILTROS": [],
    "FILAS": [
     "documento",
     "documentos"
    ],
    "VACIO": "Aún no has apuntado dónde está ningún documento.",
    "ANTIGUO": false,
    "VALORES": {},
    "PROHIBIDO": [
     "CONTRASENA",
     "CUENTA",
     "DNI"
    ],
    "PERSONALIZAN": [],
    "VENTAS": {},
    "MUESTRAS": {},
    "SOLO_LEER": [],
    "ANADIR": {},
    "PREFERENCIAS": "",
    "_refs": {
     "DOCUMENTOS": {}
    },
    "_hay": {
     "historial_fila": true
    }
   },
   "api": [
    "historial_fila"
   ],
   "base": "LISTADO"
  },
  {
   "id": "REFERENTES",
   "modulo": "listado",
   "titulo": "Referentes",
   "icono": "<path d=\"M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z\"/>",
   "web": "nucleo/secciones/listado.js",
   "version": "364c5e702e",
   "perfiles": [
    "equipo"
   ],
   "config": {
    "TABLA": "REFERENTES",
    "CLAVE": "ID",
    "CODIGO": "ID",
    "NOMBRE": "NOMBRE",
    "COLUMNAS": [
     "NOMBRE",
     "DONDE",
     "POR_QUE",
     "WEB"
    ],
    "DETALLE": [
     "DONDE",
     "POR_QUE"
    ],
    "ORDEN": "NOMBRE",
    "FILTRO": [],
    "BUSCAR": [],
    "CAMPOS": {
     "NOMBRE": {
      "titulo": "Nombre"
     },
     "TIPO": {
      "titulo": "Tipo"
     },
     "DONDE": {
      "titulo": "Dónde"
     },
     "WEB": {
      "titulo": "Web",
      "tipo": "enlace"
     },
     "QUE_HACEN": {
      "titulo": "Qué hacen",
      "tipo": "nota"
     },
     "POR_QUE": {
      "titulo": "Por qué te sirve",
      "tipo": "nota"
     },
     "CONTACTO": {
      "titulo": "Correo y teléfono"
     },
     "OTROS": {
      "titulo": "Instagram y otros"
     }
    },
    "FICHA": [
     {
      "titulo": "Por qué te sirve",
      "campos": [
       "POR_QUE"
      ]
     },
     {
      "titulo": "Qué hacen",
      "campos": [
       "QUE_HACEN",
       "TIPO",
       "DONDE"
      ]
     },
     {
      "titulo": "Contacto",
      "campos": [
       "WEB",
       "CONTACTO",
       "OTROS"
      ]
     }
    ],
    "RELACIONADOS": [],
    "VISTAS": [
     {
      "id": "TIPO",
      "titulo": "Por tipo",
      "texto": "Por lo que son: editores, marcas, personas del sector.",
      "agrupar": "TIPO",
      "sueltos": "Otros"
     },
     {
      "id": "TODOS",
      "titulo": "Todos",
      "texto": "Todos, por nombre."
     }
    ],
    "AVISOS": [],
    "EDITAR": true,
    "CREAR": true,
    "NUEVO_ID": "",
    "BORRAR": {
     "con": []
    },
    "ACCIONES": [],
    "GUARDAR": "solo",
    "MIAS": {},
    "AYUDA": false,
    "RAPIDO": true,
    "NUEVA": {},
    "RAPIDAS": {},
    "ALTA": {
     "titulo": "Nuevo referente",
     "campos": [
      "NOMBRE",
      "TIPO",
      "WEB"
     ],
     "abrir": true
    },
    "DEDUCIR": {},
    "CONTEXTO": {},
    "RESUMEN": {},
    "ARRIBA": [],
    "OBLIGATORIAS": [
     "NOMBRE"
    ],
    "TEXTO": "Marcas y personas que hacen algo parecido, para mirar cómo trabajan.",
    "FILTROS": [],
    "FILAS": [
     "referente",
     "referentes"
    ],
    "VACIO": "Aún no hay referentes.",
    "ANTIGUO": false,
    "VALORES": {},
    "PROHIBIDO": [
     "CONTRASENA",
     "CUENTA",
     "DNI"
    ],
    "PERSONALIZAN": [],
    "VENTAS": {},
    "MUESTRAS": {},
    "SOLO_LEER": [],
    "ANADIR": {},
    "PREFERENCIAS": "",
    "_refs": {
     "REFERENTES": {}
    },
    "_hay": {
     "historial_fila": true
    }
   },
   "api": [
    "historial_fila"
   ],
   "base": "LISTADO"
  },
  {
   "id": "PEDIDOS",
   "modulo": "economia5",
   "titulo": "Pedidos",
   "icono": "<path d=\"M9 4h6v3H9z\"/><path d=\"M7 5.5H5v15h14v-15h-2M8.5 11.5h7M8.5 15.5h5\"/>",
   "web": "nucleo/secciones/economia.js",
   "version": "bdb4e4aa41",
   "perfiles": [
    "equipo"
   ],
   "config": {
    "PERIODO": "",
    "NOMBRE_PERIODO": "Año",
    "DESGLOSE": "ID_VENTA",
    "NOMBRE_DESGLOSE": "Pedido",
    "NOMBRE_VENTA": "pedido",
    "PIDE_CONTRAPARTE": "No",
    "IVA_NO_RECUPERABLE": "No",
    "ALTA_CONTRAPARTE": [],
    "SERIE_EMITIDAS": "FE.",
    "SERIE_RECTIFICATIVAS": "FR.",
    "REPARTO": "",
    "PREPARA_PRESUPUESTO": "",
    "MEDIDAS": {},
    "PESTANAS": "VENTAS",
    "AYUDA": "Lo que te ha pedido cada marca: en qué paso va, lo que te debe y lo que has ganado, sin IVA.",
    "FACTURA_LINEAS": "No",
    "FACTURA_PDF": "Sí",
    "GESTORIA_CORREO": "Sí",
    "FACTURA_EMISOR": {},
    "FACTURA_PAGO": "",
    "FACTURA_PIE": "",
    "ARTICULOS": {
     "tabla": "TELAS",
     "titulo": "Mis telas",
     "codigo": "ID",
     "nombre": [
      "ID_DISENO.ID_TECNICA",
      "COLOR"
     ],
     "unidad": "m",
     "taller": "ID_DISENO.ID_PROVEEDOR",
     "filtro": [
      {
       "campo": "ID_ESTADO",
       "no": [
        "Descartada"
       ]
      }
     ],
     "_refs": {
      "TELAS": {
       "ID_DISENO": "DISENOS",
       "ID_ESTADO": "ESTADOS_TELA",
       "ID_SIMULACION": "SIMULACIONES",
       "ID_DIBUJO": "DIBUJOS",
       "ID_COLOR": "COLORES",
       "ID_COLOR_2": "COLORES"
      },
      "DISENOS": {
       "ID_TECNICA": "TECNICAS",
       "ID_PROVEEDOR": "PROVEEDORES"
      },
      "ESTADOS_TELA": {},
      "SIMULACIONES": {},
      "DIBUJOS": {},
      "COLORES": {},
      "TECNICAS": {},
      "PROVEEDORES": {
       "ID_ESTADO": "ESTADOS_PROVEEDOR",
       "ID_PRIORIDAD": "PRIORIDADES",
       "ID_TIPO": "TIPOS_PROVEEDOR",
       "ID_VIA": "VIAS",
       "ID_REGION": "REGIONES",
       "ID_A_TRAVES_DE": "PROVEEDORES"
      }
     }
    },
    "VENTAS": "VENTAS",
    "SUSCRIPCIONES": "",
    "MARGEN_MINIMO": "",
    "CUENTAS_PERSONALES": "",
    "CUENTAS_CAPITAL": "",
    "CLIENTES": {
     "tabla": "MARCAS",
     "campo": "ID_MARCA",
     "lista": {
      "campo": "LISTA",
      "valor": "Cliente"
     },
     "otros": "En prospección"
    },
    "FACTURA_LOGO": "",
    "TICKETS_CARPETA": "",
    "LINEAS_VENTA": "Sí",
    "ANTICIPO_MARCA": {
     "tabla": "NECESIDADES",
     "columna": "ID_ANTICIPO",
     "si": {
      "tabla": "SI_NO",
      "nombre": "Sí"
     },
     "porcentaje": 50
    },
    "FACTURAR": "economia",
    "VIENE_DE": {
     "campo": "ID_OFERTA",
     "titulo": "Viene de la oferta",
     "seccion": "precio"
    },
    "MONEDAS": {},
    "FACTURA_CARPETA": "",
    "_refs": {
     "DESGLOSE": "VENTAS"
    }
   },
   "api": [
    "gestoria_ver",
    "gestoria_mandada"
   ],
   "base": "ECONOMIA",
   "servidor": [
    "factura"
   ],
   "cubos": [
    "tickets",
    "facturas"
   ]
  },
  {
   "id": "ECONOMIA",
   "modulo": "economia5",
   "titulo": "Economía",
   "icono": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M15.5 8.6a4 4 0 1 0 0 6.8M7.5 10.5h6M7.5 13.5h6\"/>",
   "web": "nucleo/secciones/economia.js",
   "version": "bdb4e4aa41",
   "perfiles": [
    "equipo"
   ],
   "config": {
    "PERIODO": "",
    "NOMBRE_PERIODO": "Año",
    "DESGLOSE": "ID_VENTA",
    "NOMBRE_DESGLOSE": "Pedido",
    "NOMBRE_VENTA": "pedido",
    "PIDE_CONTRAPARTE": "No",
    "IVA_NO_RECUPERABLE": "No",
    "ALTA_CONTRAPARTE": [
     "Cliente",
     "Proveedor",
     "Gestoría",
     "Herramienta",
     "Otro"
    ],
    "SERIE_EMITIDAS": "FE.",
    "SERIE_RECTIFICATIVAS": "FR.",
    "REPARTO": "",
    "PREPARA_PRESUPUESTO": "",
    "MEDIDAS": {},
    "PESTANAS": "RESUMEN, MOVIMIENTOS, CAJA, PENDIENTE, FACTURAS, PRESUPUESTO, GESTORIA",
    "AYUDA": "Lo que entra y sale de la empresa: gastos, cobros, facturas y caja.",
    "FACTURA_LINEAS": "Sí",
    "FACTURA_PDF": "Sí",
    "GESTORIA_CORREO": "Sí",
    "FACTURA_EMISOR": {},
    "FACTURA_PAGO": "",
    "FACTURA_PIE": "",
    "ARTICULOS": {
     "tabla": "TELAS",
     "titulo": "Mis telas",
     "codigo": "ID",
     "nombre": [
      "ID_DISENO.ID_TECNICA",
      "COLOR"
     ],
     "detalle": [
      {
       "tabla": "COMPOSICION",
       "campo": "ID_DISENO",
       "con": "ID_DISENO",
       "porcentaje": "PARTE",
       "nombre": "ID_FIBRA"
      },
      {
       "campo": "ID_DISENO.ANCHO",
       "unidad": "cm de ancho"
      },
      {
       "campo": "ID_DISENO.GSM",
       "unidad": "g/m²"
      }
     ],
     "unidad": "m",
     "seccion": "telas",
     "coste": "COSTE_ESPANA",
     "ultimo": true,
     "filtro": [
      {
       "campo": "ID_ESTADO",
       "no": [
        "Descartada"
       ]
      }
     ],
     "_refs": {
      "TELAS": {
       "ID_DISENO": "DISENOS",
       "ID_ESTADO": "ESTADOS_TELA",
       "ID_SIMULACION": "SIMULACIONES",
       "ID_DIBUJO": "DIBUJOS",
       "ID_COLOR": "COLORES",
       "ID_COLOR_2": "COLORES"
      },
      "COMPOSICION": {
       "ID_DISENO": "DISENOS",
       "ID_FIBRA": "FIBRAS"
      },
      "DISENOS": {
       "ID_TECNICA": "TECNICAS",
       "ID_PROVEEDOR": "PROVEEDORES"
      },
      "ESTADOS_TELA": {},
      "SIMULACIONES": {},
      "DIBUJOS": {},
      "COLORES": {},
      "FIBRAS": {},
      "TECNICAS": {},
      "PROVEEDORES": {
       "ID_ESTADO": "ESTADOS_PROVEEDOR",
       "ID_PRIORIDAD": "PRIORIDADES",
       "ID_TIPO": "TIPOS_PROVEEDOR",
       "ID_VIA": "VIAS",
       "ID_REGION": "REGIONES",
       "ID_A_TRAVES_DE": "PROVEEDORES"
      }
     },
     "_coste": [
      "+",
      [
       "redondear",
       [
        "/",
        [
         "o",
         "COSTE_INR",
         "ID_DISENO.COSTE_INR"
        ],
        "$RUPIAS"
       ],
       2
      ],
      [
       "redondear",
       [
        "*",
        [
         "/",
         [
          "o",
          "COSTE_INR",
          "ID_DISENO.COSTE_INR"
         ],
         "$RUPIAS"
        ],
        "$ARANCEL"
       ],
       2
      ]
     ],
     "_envioCoste": "$ARANCEL",
     "_faltaCoste": "Falta el arancel",
     "_valores": {
      "RUPIAS": {
       "tabla": "AJUSTES",
       "fila": "AJUSTES",
       "columna": "RUPIAS_POR_EURO"
      },
      "ARANCEL": {
       "tabla": "AJUSTES",
       "fila": "AJUSTES",
       "columna": "ARANCEL"
      }
     }
    },
    "VENTAS": "VENTAS",
    "SUSCRIPCIONES": "",
    "MARGEN_MINIMO": "",
    "CUENTAS_PERSONALES": "Personal",
    "CUENTAS_CAPITAL": "Capital",
    "CLIENTES": {
     "tabla": "MARCAS",
     "campo": "ID_MARCA",
     "direccion": "DIRECCION",
     "lista": {
      "campo": "LISTA",
      "valor": "Cliente"
     },
     "otros": "En prospección"
    },
    "FACTURA_LOGO": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><path fill=\"#2F2A25\" d=\"M14 12h72l2 20h-3c-2-9-6-13-15-13h-11v60c0 5 2 7 9 7v3H30v-3c7 0 9-2 9-7V19H28c-9 0-13 4-15 13h-3z\"/><rect x=\"30\" y=\"95\" width=\"40\" height=\"3\" fill=\"#D9C3A0\"/></svg>",
    "TICKETS_CARPETA": "",
    "LINEAS_VENTA": "Sí",
    "ANTICIPO_MARCA": {},
    "FACTURAR": "",
    "VIENE_DE": {},
    "MONEDAS": {
     "₹": {
      "nombre": "rupias",
      "tabla": "AJUSTES",
      "fila": "AJUSTES",
      "columna": "RUPIAS_POR_EURO"
     },
     "$": {
      "nombre": "dólares"
     }
    },
    "FACTURA_CARPETA": "",
    "_refs": {
     "DESGLOSE": "VENTAS"
    }
   },
   "api": [
    "gestoria_ver",
    "gestoria_mandada"
   ],
   "servidor": [
    "factura"
   ],
   "cubos": [
    "tickets",
    "facturas"
   ]
  },
  {
   "id": "AJUSTES",
   "modulo": "ajustes",
   "titulo": "Ajustes",
   "icono": "<path d=\"M4 7h9M17 7h3M4 17h3M11 17h9\"/><circle cx=\"15\" cy=\"7\" r=\"2\"/><circle cx=\"9\" cy=\"17\" r=\"2\"/>",
   "web": "nucleo/secciones/ajustes.js",
   "version": "6c631606e0",
   "perfiles": [],
   "config": {
    "BLOQUES": [
     {
      "titulo": "Cálculos",
      "tablas": [
       {
        "tabla": "AJUSTES",
        "titulo": "Cambio, arancel y aviso",
        "nombre": "ID",
        "editar": [
         "RUPIAS_POR_EURO",
         "ARANCEL",
         "GANANCIA_MINIMA"
        ],
        "ver": [
         "RUPIAS_POR_EURO",
         "ARANCEL",
         "GANANCIA_MINIMA"
        ],
        "crear": false,
        "baja": null,
        "titulos": {
         "RUPIAS_POR_EURO": "Rupias por 1 €",
         "ARANCEL": "Arancel (0,08 = 8 %)",
         "GANANCIA_MINIMA": "Avisar si en un pedido gana menos de (€)"
        }
       }
      ]
     },
     {
      "titulo": "Pesos",
      "tablas": [
       {
        "tabla": "PRODUCTOS",
        "titulo": "Gramaje por producto",
        "nombre": "NOMBRE",
        "editar": [
         "NOMBRE",
         "GSM_DESDE",
         "GSM_HASTA",
         "ORDEN"
        ],
        "ver": [
         "NOMBRE",
         "GSM_DESDE",
         "GSM_HASTA"
        ],
        "crear": true,
        "baja": {
         "borrar": true
        },
        "titulos": {
         "NOMBRE": "Producto",
         "GSM_DESDE": "De (g/m²)",
         "GSM_HASTA": "A (g/m²)"
        },
        "orden": "ORDEN"
       },
       {
        "tabla": "BASES",
        "titulo": "Telas base del block print",
        "nombre": "NOMBRE",
        "editar": [
         "NOMBRE",
         "COMPOSICION",
         "ANCHO",
         "GSM_DESDE",
         "GSM_HASTA",
         "ORDEN"
        ],
        "ver": [
         "NOMBRE",
         "COMPOSICION",
         "ANCHO",
         "GSM_DESDE",
         "GSM_HASTA"
        ],
        "crear": true,
        "baja": {
         "borrar": true
        },
        "titulos": {
         "NOMBRE": "Tela base",
         "COMPOSICION": "Composición",
         "ANCHO": "Ancho (cm)",
         "GSM_DESDE": "Peso (g/m²)",
         "GSM_HASTA": "Hasta (g/m²), si varía"
        },
        "orden": "ORDEN"
       }
      ]
     },
     {
      "titulo": "De tus telas",
      "tablas": [
       {
        "tabla": "FIBRAS",
        "titulo": "Fibras",
        "nombre": "NOMBRE",
        "editar": [
         "NOMBRE",
         "ORDEN"
        ],
        "ver": [
         "NOMBRE"
        ],
        "crear": true,
        "baja": {
         "borrar": true
        },
        "orden": "ORDEN"
       },
       {
        "tabla": "TECNICAS",
        "titulo": "Técnicas",
        "nombre": "NOMBRE",
        "editar": [
         "NOMBRE",
         "ORDEN"
        ],
        "ver": [
         "NOMBRE"
        ],
        "crear": true,
        "baja": {
         "borrar": true
        },
        "orden": "ORDEN"
       },
       {
        "tabla": "DIBUJOS",
        "titulo": "Dibujos",
        "nombre": "NOMBRE",
        "editar": [
         "NOMBRE",
         "ORDEN"
        ],
        "ver": [
         "NOMBRE"
        ],
        "crear": true,
        "baja": {
         "borrar": true
        },
        "orden": "ORDEN"
       },
       {
        "tabla": "COLORES",
        "titulo": "Colores",
        "nombre": "NOMBRE",
        "editar": [
         "NOMBRE",
         "HEX",
         "ORDEN"
        ],
        "ver": [
         "NOMBRE",
         "HEX"
        ],
        "crear": true,
        "baja": {
         "borrar": true
        },
        "titulos": {
         "HEX": "Muestra (#RRGGBB)"
        },
        "orden": "ORDEN"
       }
      ]
     },
     {
      "titulo": "De marcas y proveedores",
      "tablas": [
       {
        "tabla": "TIPOS_MARCA",
        "titulo": "Tipos de marca",
        "nombre": "NOMBRE",
        "editar": [
         "NOMBRE",
         "ORDEN"
        ],
        "ver": [
         "NOMBRE"
        ],
        "crear": true,
        "baja": {
         "borrar": true
        },
        "orden": "ORDEN"
       },
       {
        "tabla": "VIAS",
        "titulo": "Primer contacto por",
        "nombre": "NOMBRE",
        "editar": [
         "NOMBRE",
         "ORDEN"
        ],
        "ver": [
         "NOMBRE"
        ],
        "crear": true,
        "baja": {
         "borrar": true
        },
        "orden": "ORDEN"
       },
       {
        "tabla": "TIPOS_PROVEEDOR",
        "titulo": "Tipos de proveedor",
        "nombre": "NOMBRE",
        "editar": [
         "NOMBRE",
         "ORDEN"
        ],
        "ver": [
         "NOMBRE"
        ],
        "crear": true,
        "baja": {
         "borrar": true
        },
        "orden": "ORDEN"
       },
       {
        "tabla": "REGIONES",
        "titulo": "Regiones",
        "nombre": "NOMBRE",
        "editar": [
         "NOMBRE",
         "ORDEN"
        ],
        "ver": [
         "NOMBRE"
        ],
        "crear": true,
        "baja": {
         "borrar": true
        },
        "orden": "ORDEN"
       }
      ]
     },
     {
      "titulo": "De tareas y reuniones",
      "tablas": [
       {
        "tabla": "TEMAS",
        "titulo": "Áreas",
        "nombre": "NOMBRE",
        "editar": [
         "NOMBRE",
         "ORDEN"
        ],
        "ver": [
         "NOMBRE"
        ],
        "crear": true,
        "baja": {
         "borrar": true
        },
        "orden": "ORDEN"
       },
       {
        "tabla": "FORMATOS",
        "titulo": "Cómo fue una reunión",
        "nombre": "NOMBRE",
        "editar": [
         "NOMBRE",
         "ORDEN"
        ],
        "ver": [
         "NOMBRE"
        ],
        "crear": true,
        "baja": {
         "borrar": true
        },
        "orden": "ORDEN"
       },
       {
        "tabla": "OTROS_CONTACTOS",
        "titulo": "Otros contactos",
        "nombre": "NOMBRE",
        "editar": [
         "NOMBRE"
        ],
        "ver": [
         "NOMBRE"
        ],
        "crear": true,
        "baja": {
         "borrar": true
        }
       }
      ]
     }
    ],
    "PERIODO": "",
    "NOMBRE_PERIODO": "Temporada",
    "SOLO_LEER": [],
    "ACCIONES": [
     {
      "id": "TUS_AJUSTES",
      "titulo": "Ajustes",
      "web": "telas/ajustes/inicio.js",
      "v": "bee65bdbc1",
      "inicio": true
     }
    ],
    "COSAS": {
     "FIBRAS": [
      "fibra",
      "fibras"
     ],
     "TECNICAS": [
      "técnica",
      "técnicas"
     ],
     "DIBUJOS": [
      "dibujo",
      "dibujos"
     ],
     "COLORES": [
      "color",
      "colores"
     ],
     "REGIONES": [
      "región",
      "regiones"
     ],
     "TIPOS_PROVEEDOR": [
      "tipo de proveedor",
      "tipos de proveedor"
     ],
     "TIPOS_MARCA": [
      "tipo de marca",
      "tipos de marca"
     ],
     "FORMATOS": [
      "formato",
      "formatos"
     ],
     "VIAS": [
      "vía de contacto",
      "vías de contacto"
     ],
     "TEMAS": [
      "área",
      "áreas"
     ],
     "OTROS_CONTACTOS": [
      "otro contacto",
      "otros contactos"
     ],
     "PRODUCTOS": [
      "producto",
      "productos"
     ],
     "BASES": [
      "tela base",
      "telas base"
     ],
     "COMPOSICION": [
      "tela con esa fibra",
      "telas con esa fibra",
      "en Mis telas"
     ],
     "DISENOS": [
      "diseño",
      "diseños",
      "en Mis telas"
     ],
     "TELAS": [
      "tela",
      "telas",
      "en Mis telas"
     ],
     "MARCAS": [
      "marca",
      "marcas",
      "en Marcas"
     ],
     "COMPARATIVA": [
      "comparativa",
      "comparativas",
      "en Marcas"
     ],
     "PROVEEDORES": [
      "proveedor",
      "proveedores",
      "en Proveedores"
     ],
     "SEGUIMIENTO": [
      "apunte",
      "apuntes",
      "en Hoy o en Historial"
     ]
    },
    "TODAS": false,
    "AYUDA": "",
    "_tablas": {
     "AJUSTES": {
      "clave": "ID",
      "prefijo": "",
      "nombre": "ID",
      "unicas": [],
      "columnas": [
       {
        "n": "ID",
        "tipo": "texto",
        "ob": true
       },
       {
        "n": "RUPIAS_POR_EURO",
        "tipo": "numero"
       },
       {
        "n": "MARGEN",
        "tipo": "numero"
       },
       {
        "n": "ARANCEL",
        "tipo": "numero"
       },
       {
        "n": "GANANCIA_MINIMA",
        "tipo": "importe"
       }
      ]
     },
     "PRODUCTOS": {
      "clave": "ID",
      "prefijo": "PRD",
      "nombre": "NOMBRE",
      "unicas": [
       [
        "NOMBRE"
       ]
      ],
      "columnas": [
       {
        "n": "ID",
        "tipo": "texto",
        "ob": true
       },
       {
        "n": "NOMBRE",
        "tipo": "texto",
        "ob": true
       },
       {
        "n": "GSM_DESDE",
        "tipo": "numero",
        "ob": true
       },
       {
        "n": "GSM_HASTA",
        "tipo": "numero",
        "ob": true
       },
       {
        "n": "ORDEN",
        "tipo": "numero"
       }
      ]
     },
     "BASES": {
      "clave": "ID",
      "prefijo": "BAS",
      "nombre": "NOMBRE",
      "unicas": [
       [
        "NOMBRE"
       ]
      ],
      "columnas": [
       {
        "n": "ID",
        "tipo": "texto",
        "ob": true
       },
       {
        "n": "NOMBRE",
        "tipo": "texto",
        "ob": true
       },
       {
        "n": "COMPOSICION",
        "tipo": "texto"
       },
       {
        "n": "ANCHO",
        "tipo": "texto"
       },
       {
        "n": "GSM_DESDE",
        "tipo": "numero"
       },
       {
        "n": "GSM_HASTA",
        "tipo": "numero"
       },
       {
        "n": "ORDEN",
        "tipo": "numero"
       }
      ]
     },
     "FIBRAS": {
      "clave": "ID",
      "prefijo": "FIB",
      "nombre": "NOMBRE",
      "unicas": [
       [
        "NOMBRE"
       ]
      ],
      "columnas": [
       {
        "n": "ID",
        "tipo": "texto",
        "ob": true
       },
       {
        "n": "NOMBRE",
        "tipo": "texto"
       },
       {
        "n": "ORDEN",
        "tipo": "numero"
       }
      ]
     },
     "TECNICAS": {
      "clave": "ID",
      "prefijo": "TEC",
      "nombre": "NOMBRE",
      "unicas": [
       [
        "NOMBRE"
       ]
      ],
      "columnas": [
       {
        "n": "ID",
        "tipo": "texto",
        "ob": true
       },
       {
        "n": "NOMBRE",
        "tipo": "texto"
       },
       {
        "n": "ORDEN",
        "tipo": "numero"
       }
      ]
     },
     "DIBUJOS": {
      "clave": "ID",
      "prefijo": "DIB",
      "nombre": "NOMBRE",
      "unicas": [
       [
        "NOMBRE"
       ]
      ],
      "columnas": [
       {
        "n": "ID",
        "tipo": "texto",
        "ob": true
       },
       {
        "n": "NOMBRE",
        "tipo": "texto"
       },
       {
        "n": "ORDEN",
        "tipo": "numero"
       }
      ]
     },
     "COLORES": {
      "clave": "ID",
      "prefijo": "COL",
      "nombre": "NOMBRE",
      "unicas": [
       [
        "NOMBRE"
       ]
      ],
      "columnas": [
       {
        "n": "ID",
        "tipo": "texto",
        "ob": true
       },
       {
        "n": "NOMBRE",
        "tipo": "texto"
       },
       {
        "n": "HEX",
        "tipo": "texto"
       },
       {
        "n": "ORDEN",
        "tipo": "numero"
       }
      ]
     },
     "TIPOS_MARCA": {
      "clave": "ID",
      "prefijo": "TMA",
      "nombre": "NOMBRE",
      "unicas": [
       [
        "NOMBRE"
       ]
      ],
      "columnas": [
       {
        "n": "ID",
        "tipo": "texto",
        "ob": true
       },
       {
        "n": "NOMBRE",
        "tipo": "texto"
       },
       {
        "n": "ORDEN",
        "tipo": "numero"
       }
      ]
     },
     "VIAS": {
      "clave": "ID",
      "prefijo": "VIA",
      "nombre": "NOMBRE",
      "unicas": [
       [
        "NOMBRE"
       ]
      ],
      "columnas": [
       {
        "n": "ID",
        "tipo": "texto",
        "ob": true
       },
       {
        "n": "NOMBRE",
        "tipo": "texto"
       },
       {
        "n": "ORDEN",
        "tipo": "numero"
       }
      ]
     },
     "TIPOS_PROVEEDOR": {
      "clave": "ID",
      "prefijo": "TPR",
      "nombre": "NOMBRE",
      "unicas": [
       [
        "NOMBRE"
       ]
      ],
      "columnas": [
       {
        "n": "ID",
        "tipo": "texto",
        "ob": true
       },
       {
        "n": "NOMBRE",
        "tipo": "texto"
       },
       {
        "n": "ORDEN",
        "tipo": "numero"
       }
      ]
     },
     "REGIONES": {
      "clave": "ID",
      "prefijo": "REG",
      "nombre": "NOMBRE",
      "unicas": [
       [
        "NOMBRE"
       ]
      ],
      "columnas": [
       {
        "n": "ID",
        "tipo": "texto",
        "ob": true
       },
       {
        "n": "NOMBRE",
        "tipo": "texto"
       },
       {
        "n": "ORDEN",
        "tipo": "numero"
       }
      ]
     },
     "TEMAS": {
      "clave": "ID",
      "prefijo": "TEM",
      "nombre": "NOMBRE",
      "unicas": [
       [
        "NOMBRE"
       ]
      ],
      "columnas": [
       {
        "n": "ID",
        "tipo": "texto",
        "ob": true
       },
       {
        "n": "NOMBRE",
        "tipo": "texto"
       },
       {
        "n": "ORDEN",
        "tipo": "numero"
       }
      ]
     },
     "FORMATOS": {
      "clave": "ID",
      "prefijo": "FOR",
      "nombre": "NOMBRE",
      "unicas": [
       [
        "NOMBRE"
       ]
      ],
      "columnas": [
       {
        "n": "ID",
        "tipo": "texto",
        "ob": true
       },
       {
        "n": "NOMBRE",
        "tipo": "texto"
       },
       {
        "n": "ORDEN",
        "tipo": "numero"
       }
      ]
     },
     "OTROS_CONTACTOS": {
      "clave": "ID",
      "prefijo": "O-",
      "nombre": "NOMBRE",
      "unicas": [
       [
        "NOMBRE"
       ]
      ],
      "columnas": [
       {
        "n": "ID",
        "tipo": "texto",
        "ob": true
       },
       {
        "n": "NOMBRE",
        "tipo": "texto"
       },
       {
        "n": "LOG",
        "tipo": "log"
       }
      ]
     }
    },
    "_archivos": {},
    "_usos": "ajustes_usos"
   },
   "api": [
    "ajustes_usos",
    "historial_fila"
   ]
  },
  {
   "id": "QR",
   "modulo": "qr5",
   "titulo": "QR para imprimir",
   "icono": "<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><path d=\"M14 14h3v3h-3zM21 14v7h-4\"/>",
   "web": "telas/secciones/qr.js",
   "version": "95ade37c0a",
   "perfiles": [
    "equipo"
   ],
   "config": {},
   "api": [],
   "enPerfil": true
  }
 ],
 "entrar": [
  "codigo"
 ],
 "supabase": {
  "prod": {
   "url": "https://ytlccsxfyxpgdweakdwm.supabase.co",
   "clave": "sb_publishable_puP8N9vfhgQXSg3l0AKHlw_xM0XI194",
   "nombre": "telas"
  },
  "dev": {
   "url": "https://kwrbgqozivazacbnipnp.supabase.co",
   "clave": "sb_publishable_J4f3mRq_JWYif1GitUVs2A_61LZ0Fcx",
   "nombre": "telas-dev"
  }
 },
 "avisos": {
  "prod": "BHSi5ye_T1L_5LjKE3s70H-sqxFHWSc7NdKEHDCvmO2sfXinOdu4mBdjpFu0BgUNoRHQisjg-R14mwlJXkW0F1o",
  "dev": "BLX7RIDMikZm3mRLhzj1qLnMWm1pWDAI1HGJiZpKEK572PVQKSg5GlsqBpR3BV_7xLdCqgv4rmeQJd-V06So3DY",
  "local": "BLV81C-d11zovA0OF0Lw8_1n9sJ02rUvdXG0nJ0TLsbQTX5BR0GjDidCABVPCX5Wh5hOi2IhJmtgYZ5y8P8nQIA",
  "elegir": true
 },
 "uso": {
  "app": "telas",
  "prod": {
   "url": "https://vguojgqeoaaowktbagbm.supabase.co",
   "clave": "sb_publishable_It-DNlk9IELXRCEEjH3DOg_PaQ9r0J4"
  },
  "dev": {
   "url": "https://wpjcdszlkzxbmqkqyjsn.supabase.co",
   "clave": "sb_publishable_bKp5qCd6Gk5NaToFOz0Wig_dKxkLaKV"
  }
 },
 "directo": {
  "movimientos": "MOVIMIENTOS",
  "ventas": "VENTAS",
  "venta_lineas": "VENTA_LINEAS",
  "categorias": "CATEGORIAS",
  "cuentas": "CUENTAS",
  "contrapartes": "CONTRAPARTES",
  "facturas": "FACTURAS",
  "factura_lineas": "FACTURA_LINEAS",
  "empresa": "EMPRESA",
  "presupuestos": "PRESUPUESTOS",
  "fases": "FASES",
  "tipos_marca": "TIPOS_MARCA",
  "prioridades": "PRIORIDADES",
  "vias": "VIAS",
  "si_no": "SI_NO",
  "tipos_proveedor": "TIPOS_PROVEEDOR",
  "estados_proveedor": "ESTADOS_PROVEEDOR",
  "regiones": "REGIONES",
  "tecnicas": "TECNICAS",
  "fibras": "FIBRAS",
  "estados_tela": "ESTADOS_TELA",
  "tipos_seguimiento": "TIPOS_SEGUIMIENTO",
  "estados_tarea": "ESTADOS_TAREA",
  "temas": "TEMAS",
  "formatos": "FORMATOS",
  "tipos_precio": "TIPOS_PRECIO",
  "estados_comparativa": "ESTADOS_COMPARATIVA",
  "simulaciones": "SIMULACIONES",
  "dibujos": "DIBUJOS",
  "colores": "COLORES",
  "marcas": "MARCAS",
  "necesidades": "NECESIDADES",
  "proveedores": "PROVEEDORES",
  "otros_contactos": "OTROS_CONTACTOS",
  "personas": "PERSONAS",
  "seguimiento": "SEGUIMIENTO",
  "disenos": "DISENOS",
  "telas": "TELAS",
  "composicion": "COMPOSICION",
  "intereses": "INTERESES",
  "competidores": "COMPETIDORES",
  "comparativa": "COMPARATIVA",
  "propuestas": "PROPUESTAS",
  "ferias": "FERIAS",
  "documentos": "DOCUMENTOS",
  "referentes": "REFERENTES",
  "ajustes": "AJUSTES",
  "productos": "PRODUCTOS",
  "bases": "BASES",
  "ofertas": "OFERTAS",
  "interesados": "INTERESADOS"
 },
 "directoSenal": [
  "ajustes",
  "bases",
  "categorias",
  "comparativa",
  "contrapartes",
  "cuentas",
  "disenos",
  "documentos",
  "empresa",
  "factura_lineas",
  "facturas",
  "ferias",
  "interesados",
  "movimientos",
  "ofertas",
  "presupuestos",
  "productos",
  "propuestas",
  "proveedores",
  "referentes",
  "telas",
  "venta_lineas",
  "ventas"
 ],
 "alSalir": {
  "copias": [
   "telas_sinred_catalogo",
   "telas_sinred_marcas"
  ],
  "todo": [
   "telas_sinred_sala",
   "telas_reunion_sala",
   "telas_reunion_repaso",
   "telas_catalogo_desde"
  ]
 },
 "buscar": {
  "grupos": [
   {
    "titulo": "Marcas",
    "tabla": "MARCAS",
    "secciones": [
     {
      "id": "MARCAS",
      "base": "LISTADO",
      "si": []
     }
    ],
    "nombre": [
     "NOMBRE"
    ],
    "codigo": "ID",
    "buscar": [
     {
      "campo": "CIUDAD",
      "titulo": ""
     },
     {
      "tabla": "PERSONAS",
      "campo": "ID_MARCA",
      "columna": "NOMBRE",
      "titulo": "Contacto"
     }
    ],
    "detalle": [
     {
      "campo": "ID_FASE",
      "sinNumero": true
     },
     {
      "campo": "CIUDAD"
     }
    ],
    "abrir": "ficha",
    "_refs": {
     "MARCAS": {
      "ID_FASE": "FASES",
      "ID_TIPO_MARCA": "TIPOS_MARCA",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_VIA": "VIAS"
     },
     "PERSONAS": {
      "ID_MARCA": "MARCAS",
      "ID_PROVEEDOR": "PROVEEDORES"
     },
     "FASES": {},
     "TIPOS_MARCA": {},
     "PRIORIDADES": {},
     "VIAS": {},
     "PROVEEDORES": {
      "ID_ESTADO": "ESTADOS_PROVEEDOR",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_TIPO": "TIPOS_PROVEEDOR",
      "ID_VIA": "VIAS",
      "ID_REGION": "REGIONES",
      "ID_A_TRAVES_DE": "PROVEEDORES"
     },
     "ESTADOS_PROVEEDOR": {},
     "TIPOS_PROVEEDOR": {},
     "REGIONES": {}
    }
   },
   {
    "titulo": "Proveedores",
    "tabla": "PROVEEDORES",
    "secciones": [
     {
      "id": "PROVEEDORES",
      "base": "LISTADO",
      "si": []
     }
    ],
    "nombre": [
     "NOMBRE"
    ],
    "codigo": "ID",
    "buscar": [
     {
      "campo": "ZONA",
      "titulo": ""
     },
     {
      "tabla": "PERSONAS",
      "campo": "ID_PROVEEDOR",
      "columna": "NOMBRE",
      "titulo": "Contacto"
     }
    ],
    "detalle": [
     {
      "campo": "ID_ESTADO",
      "sinNumero": true
     },
     {
      "campo": "ZONA"
     }
    ],
    "abrir": "ficha",
    "_refs": {
     "PROVEEDORES": {
      "ID_ESTADO": "ESTADOS_PROVEEDOR",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_TIPO": "TIPOS_PROVEEDOR",
      "ID_VIA": "VIAS",
      "ID_REGION": "REGIONES",
      "ID_A_TRAVES_DE": "PROVEEDORES"
     },
     "PERSONAS": {
      "ID_MARCA": "MARCAS",
      "ID_PROVEEDOR": "PROVEEDORES"
     },
     "ESTADOS_PROVEEDOR": {},
     "PRIORIDADES": {},
     "TIPOS_PROVEEDOR": {},
     "VIAS": {},
     "REGIONES": {},
     "MARCAS": {
      "ID_FASE": "FASES",
      "ID_TIPO_MARCA": "TIPOS_MARCA",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_VIA": "VIAS"
     },
     "FASES": {},
     "TIPOS_MARCA": {}
    }
   },
   {
    "titulo": "Telas",
    "tabla": "TELAS",
    "secciones": [
     {
      "id": "TELAS",
      "base": "LISTADO",
      "si": []
     }
    ],
    "nombre": [
     "ID_DISENO.ID_TECNICA",
     "COLOR"
    ],
    "codigo": "ID",
    "buscar": [
     {
      "campo": "ID_DISENO.NOMBRE_DISENO",
      "titulo": ""
     },
     {
      "tabla": "COMPOSICION",
      "campo": "ID_DISENO",
      "columna": "ID_FIBRA",
      "titulo": "Composición",
      "con": "ID_DISENO"
     },
     {
      "campo": "REF_PROVEEDOR",
      "titulo": "Ref. del proveedor"
     },
     {
      "campo": "ID_DISENO.ID_PROVEEDOR",
      "titulo": "Proveedor"
     }
    ],
    "detalle": [
     {
      "campo": "ID_DISENO.NOMBRE_DISENO"
     },
     {
      "campo": "ID"
     },
     {
      "campo": "ID_ESTADO"
     }
    ],
    "abrir": "ficha",
    "_refs": {
     "TELAS": {
      "ID_DISENO": "DISENOS",
      "ID_ESTADO": "ESTADOS_TELA",
      "ID_SIMULACION": "SIMULACIONES",
      "ID_DIBUJO": "DIBUJOS",
      "ID_COLOR": "COLORES",
      "ID_COLOR_2": "COLORES"
     },
     "COMPOSICION": {
      "ID_DISENO": "DISENOS",
      "ID_FIBRA": "FIBRAS"
     },
     "DISENOS": {
      "ID_TECNICA": "TECNICAS",
      "ID_PROVEEDOR": "PROVEEDORES"
     },
     "ESTADOS_TELA": {},
     "SIMULACIONES": {},
     "DIBUJOS": {},
     "COLORES": {},
     "FIBRAS": {},
     "TECNICAS": {},
     "PROVEEDORES": {
      "ID_ESTADO": "ESTADOS_PROVEEDOR",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_TIPO": "TIPOS_PROVEEDOR",
      "ID_VIA": "VIAS",
      "ID_REGION": "REGIONES",
      "ID_A_TRAVES_DE": "PROVEEDORES"
     }
    }
   },
   {
    "titulo": "Tareas y notas",
    "tabla": "SEGUIMIENTO",
    "secciones": [
     {
      "id": "HOY",
      "base": "LISTADO",
      "si": [
       {
        "campo": "ID_ESTADO",
        "no": [
         "Hecha",
         "Descartada"
        ]
       },
       {
        "campo": "ID_TIPO",
        "no": [
         "Nota"
        ]
       }
      ]
     },
     {
      "id": "SEGUIMIENTO",
      "base": "LISTADO",
      "si": []
     }
    ],
    "nombre": [
     "DETALLE"
    ],
    "codigo": "ID",
    "buscar": [
     {
      "campo": "ID_MARCA",
      "titulo": ""
     },
     {
      "campo": "ID_PROVEEDOR",
      "titulo": ""
     },
     {
      "campo": "ID_OTRO",
      "titulo": ""
     }
    ],
    "detalle": [
     {
      "campo": "ID_TIPO"
     },
     {
      "campo": "FECHA"
     },
     {
      "campo": "ID_MARCA"
     },
     {
      "campo": "ID_PROVEEDOR"
     },
     {
      "campo": "ID_OTRO"
     }
    ],
    "abrir": "ficha",
    "_refs": {
     "SEGUIMIENTO": {
      "ID_TIPO": "TIPOS_SEGUIMIENTO",
      "ID_TEMA": "TEMAS",
      "ID_ESTADO": "ESTADOS_TAREA",
      "ID_FORMATO": "FORMATOS",
      "ID_MARCA": "MARCAS",
      "ID_PROVEEDOR": "PROVEEDORES",
      "ID_OTRO": "OTROS_CONTACTOS"
     },
     "TIPOS_SEGUIMIENTO": {},
     "TEMAS": {},
     "ESTADOS_TAREA": {},
     "FORMATOS": {},
     "MARCAS": {
      "ID_FASE": "FASES",
      "ID_TIPO_MARCA": "TIPOS_MARCA",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_VIA": "VIAS"
     },
     "PROVEEDORES": {
      "ID_ESTADO": "ESTADOS_PROVEEDOR",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_TIPO": "TIPOS_PROVEEDOR",
      "ID_VIA": "VIAS",
      "ID_REGION": "REGIONES",
      "ID_A_TRAVES_DE": "PROVEEDORES"
     },
     "OTROS_CONTACTOS": {},
     "FASES": {},
     "TIPOS_MARCA": {},
     "PRIORIDADES": {},
     "VIAS": {},
     "ESTADOS_PROVEEDOR": {},
     "TIPOS_PROVEEDOR": {},
     "REGIONES": {}
    }
   }
  ],
  "texto": "Por nombre, contacto, ciudad, zona, composición, referencia del proveedor o código (bor41 es BOR-004-01).",
  "placeholder": "Busca una marca, una persona, una ciudad o un código",
  "version": "32931db5b5"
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
      "nombre": "ID_VENTA",
      "tipo": "ref",
      "ref": "VENTAS"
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
      "nombre": "IVA_IMPORTACION",
      "tipo": "importe"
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
     "movimientos_id_venta_fkey": [
      "ID_VENTA"
     ],
     "movimientos_retencion_valores": [
      "RETENCION"
     ]
    }
   },
   "VENTAS": {
    "db": "ventas",
    "clave": "ID",
    "prefijo": "VEN",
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
      "nombre": "ID_CONTRAPARTE",
      "tipo": "ref",
      "ref": "CONTRAPARTES"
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
      "nombre": "ANTICIPO",
      "tipo": "numero"
     },
     {
      "nombre": "ENVIO",
      "tipo": "importe"
     },
     {
      "nombre": "ID_OFERTA",
      "tipo": "ref",
      "ref": "OFERTAS"
     },
     {
      "nombre": "FECHA_ENVIO",
      "tipo": "fecha"
     },
     {
      "nombre": "FECHA_ENTREGA",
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
     "ventas_pkey": [
      "ID"
     ],
     "ventas_id_formato": [
      "ID"
     ],
     "ventas_id_contraparte_fkey": [
      "ID_CONTRAPARTE"
     ],
     "ventas_id_oferta_fkey": [
      "ID_OFERTA"
     ]
    }
   },
   "VENTA_LINEAS": {
    "db": "venta_lineas",
    "clave": "ID",
    "prefijo": "VLI",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_VENTA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "VENTAS"
     },
     {
      "nombre": "ARTICULO",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "TELAS"
     },
     {
      "nombre": "CANTIDAD",
      "tipo": "numero"
     },
     {
      "nombre": "PRECIO",
      "tipo": "importe"
     },
     {
      "nombre": "ID_PROVEEDOR",
      "tipo": "ref",
      "ref": "PROVEEDORES"
     },
     {
      "nombre": "TRANSPORTISTA",
      "tipo": "texto"
     },
     {
      "nombre": "SEGUIMIENTO",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "venta_lineas_pkey": [
      "ID"
     ],
     "venta_lineas_id_formato": [
      "ID"
     ],
     "venta_lineas_id_venta_fkey": [
      "ID_VENTA"
     ],
     "venta_lineas_articulo_fkey": [
      "ARTICULO"
     ],
     "venta_lineas_id_proveedor_fkey": [
      "ID_PROVEEDOR"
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
      "nombre": "ID_MARCA",
      "tipo": "ref",
      "ref": "MARCAS"
     },
     {
      "nombre": "ID_PROVEEDOR",
      "tipo": "ref",
      "ref": "PROVEEDORES"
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
     "contrapartes_id_marca_fkey": [
      "ID_MARCA"
     ],
     "contrapartes_id_proveedor_fkey": [
      "ID_PROVEEDOR"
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
      "nombre": "ID_VENTA",
      "tipo": "texto"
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
      "nombre": "IVA_IMPORTACION",
      "tipo": "importe"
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
   "FASES": {
    "db": "fases",
    "clave": "ID",
    "prefijo": "FAS",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "fases_pkey": [
      "ID"
     ],
     "fases_id_formato": [
      "ID"
     ],
     "fases_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "TIPOS_MARCA": {
    "db": "tipos_marca",
    "clave": "ID",
    "prefijo": "TMA",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "tipos_marca_pkey": [
      "ID"
     ],
     "tipos_marca_id_formato": [
      "ID"
     ],
     "tipos_marca_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "PRIORIDADES": {
    "db": "prioridades",
    "clave": "ID",
    "prefijo": "PRI",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "prioridades_pkey": [
      "ID"
     ],
     "prioridades_id_formato": [
      "ID"
     ],
     "prioridades_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "VIAS": {
    "db": "vias",
    "clave": "ID",
    "prefijo": "VIA",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "vias_pkey": [
      "ID"
     ],
     "vias_id_formato": [
      "ID"
     ],
     "vias_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "SI_NO": {
    "db": "si_no",
    "clave": "ID",
    "prefijo": "SNO",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "si_no_pkey": [
      "ID"
     ],
     "si_no_id_formato": [
      "ID"
     ],
     "si_no_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "TIPOS_PROVEEDOR": {
    "db": "tipos_proveedor",
    "clave": "ID",
    "prefijo": "TPR",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "tipos_proveedor_pkey": [
      "ID"
     ],
     "tipos_proveedor_id_formato": [
      "ID"
     ],
     "tipos_proveedor_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "ESTADOS_PROVEEDOR": {
    "db": "estados_proveedor",
    "clave": "ID",
    "prefijo": "EPR",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "estados_proveedor_pkey": [
      "ID"
     ],
     "estados_proveedor_id_formato": [
      "ID"
     ],
     "estados_proveedor_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "REGIONES": {
    "db": "regiones",
    "clave": "ID",
    "prefijo": "REG",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "regiones_pkey": [
      "ID"
     ],
     "regiones_id_formato": [
      "ID"
     ],
     "regiones_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "TECNICAS": {
    "db": "tecnicas",
    "clave": "ID",
    "prefijo": "TEC",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "tecnicas_pkey": [
      "ID"
     ],
     "tecnicas_id_formato": [
      "ID"
     ],
     "tecnicas_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "FIBRAS": {
    "db": "fibras",
    "clave": "ID",
    "prefijo": "FIB",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "fibras_pkey": [
      "ID"
     ],
     "fibras_id_formato": [
      "ID"
     ],
     "fibras_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "ESTADOS_TELA": {
    "db": "estados_tela",
    "clave": "ID",
    "prefijo": "ETE",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "estados_tela_pkey": [
      "ID"
     ],
     "estados_tela_id_formato": [
      "ID"
     ],
     "estados_tela_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "TIPOS_SEGUIMIENTO": {
    "db": "tipos_seguimiento",
    "clave": "ID",
    "prefijo": "TSE",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "tipos_seguimiento_pkey": [
      "ID"
     ],
     "tipos_seguimiento_id_formato": [
      "ID"
     ],
     "tipos_seguimiento_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "ESTADOS_TAREA": {
    "db": "estados_tarea",
    "clave": "ID",
    "prefijo": "EST",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "estados_tarea_pkey": [
      "ID"
     ],
     "estados_tarea_id_formato": [
      "ID"
     ],
     "estados_tarea_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "TEMAS": {
    "db": "temas",
    "clave": "ID",
    "prefijo": "TEM",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "temas_pkey": [
      "ID"
     ],
     "temas_id_formato": [
      "ID"
     ],
     "temas_nombre_key": [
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
      "tipo": "texto"
     },
     {
      "nombre": "ORDEN",
      "tipo": "numero"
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
   "TIPOS_PRECIO": {
    "db": "tipos_precio",
    "clave": "ID",
    "prefijo": "TPC",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "tipos_precio_pkey": [
      "ID"
     ],
     "tipos_precio_id_formato": [
      "ID"
     ],
     "tipos_precio_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "ESTADOS_COMPARATIVA": {
    "db": "estados_comparativa",
    "clave": "ID",
    "prefijo": "ECO",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "estados_comparativa_pkey": [
      "ID"
     ],
     "estados_comparativa_id_formato": [
      "ID"
     ],
     "estados_comparativa_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "SIMULACIONES": {
    "db": "simulaciones",
    "clave": "ID",
    "prefijo": "SIM",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "simulaciones_pkey": [
      "ID"
     ],
     "simulaciones_id_formato": [
      "ID"
     ],
     "simulaciones_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "DIBUJOS": {
    "db": "dibujos",
    "clave": "ID",
    "prefijo": "DIB",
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
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "dibujos_pkey": [
      "ID"
     ],
     "dibujos_id_formato": [
      "ID"
     ],
     "dibujos_nombre_key": [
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
      "nombre": "NOMBRE",
      "tipo": "texto"
     },
     {
      "nombre": "HEX",
      "tipo": "texto"
     },
     {
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "colores_pkey": [
      "ID"
     ],
     "colores_id_formato": [
      "ID"
     ],
     "colores_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "MARCAS": {
    "db": "marcas",
    "clave": "ID",
    "prefijo": "M-",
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
      "nombre": "ID_FASE",
      "tipo": "ref",
      "ref": "FASES"
     },
     {
      "nombre": "ID_TIPO_MARCA",
      "tipo": "ref",
      "ref": "TIPOS_MARCA"
     },
     {
      "nombre": "ID_PRIORIDAD",
      "tipo": "ref",
      "ref": "PRIORIDADES"
     },
     {
      "nombre": "ID_VIA",
      "tipo": "ref",
      "ref": "VIAS"
     },
     {
      "nombre": "CIUDAD",
      "tipo": "texto"
     },
     {
      "nombre": "DIRECCION",
      "tipo": "texto"
     },
     {
      "nombre": "WEB",
      "tipo": "texto"
     },
     {
      "nombre": "INSTAGRAM",
      "tipo": "texto"
     },
     {
      "nombre": "QUE_FABRICAN",
      "tipo": "texto"
     },
     {
      "nombre": "NOTA",
      "tipo": "texto"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "LISTA",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "marcas_pkey": [
      "ID"
     ],
     "marcas_id_formato": [
      "ID"
     ],
     "marcas_id_fase_fkey": [
      "ID_FASE"
     ],
     "marcas_id_tipo_marca_fkey": [
      "ID_TIPO_MARCA"
     ],
     "marcas_id_prioridad_fkey": [
      "ID_PRIORIDAD"
     ],
     "marcas_id_via_fkey": [
      "ID_VIA"
     ]
    }
   },
   "NECESIDADES": {
    "db": "necesidades",
    "clave": "ID_MARCA",
    "columnas": [
     {
      "nombre": "ID_MARCA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "MARCAS"
     },
     {
      "nombre": "MATERIAL",
      "tipo": "texto"
     },
     {
      "nombre": "QUE_TELAS",
      "tipo": "texto"
     },
     {
      "nombre": "ANCHO",
      "tipo": "texto"
     },
     {
      "nombre": "PESO",
      "tipo": "texto"
     },
     {
      "nombre": "MARTINDALE_MIN",
      "tipo": "texto"
     },
     {
      "nombre": "PAGAN_HOY",
      "tipo": "texto"
     },
     {
      "nombre": "PRECIO_OBJETIVO",
      "tipo": "texto"
     },
     {
      "nombre": "CANTIDADES",
      "tipo": "texto"
     },
     {
      "nombre": "ID_IMPORTAN",
      "tipo": "ref",
      "ref": "SI_NO"
     },
     {
      "nombre": "ID_ANTICIPO",
      "tipo": "ref",
      "ref": "SI_NO"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "necesidades_pkey": [
      "ID_MARCA"
     ],
     "necesidades_id_marca_fkey": [
      "ID_MARCA"
     ],
     "necesidades_id_importan_fkey": [
      "ID_IMPORTAN"
     ],
     "necesidades_id_anticipo_fkey": [
      "ID_ANTICIPO"
     ]
    }
   },
   "PROVEEDORES": {
    "db": "proveedores",
    "clave": "ID",
    "prefijo": "P-",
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
      "nombre": "ID_ESTADO",
      "tipo": "ref",
      "ref": "ESTADOS_PROVEEDOR"
     },
     {
      "nombre": "ID_PRIORIDAD",
      "tipo": "ref",
      "ref": "PRIORIDADES"
     },
     {
      "nombre": "ID_TIPO",
      "tipo": "ref",
      "ref": "TIPOS_PROVEEDOR"
     },
     {
      "nombre": "ID_VIA",
      "tipo": "ref",
      "ref": "VIAS"
     },
     {
      "nombre": "ZONA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_REGION",
      "tipo": "ref",
      "ref": "REGIONES"
     },
     {
      "nombre": "DIRECCION",
      "tipo": "texto"
     },
     {
      "nombre": "WEB",
      "tipo": "texto"
     },
     {
      "nombre": "QUE_TIENEN",
      "tipo": "texto"
     },
     {
      "nombre": "BASES",
      "tipo": "texto"
     },
     {
      "nombre": "ANCHO",
      "tipo": "texto"
     },
     {
      "nombre": "PESO",
      "tipo": "texto"
     },
     {
      "nombre": "PEDIDO_MINIMO",
      "tipo": "texto"
     },
     {
      "nombre": "PRECIO_30",
      "tipo": "texto"
     },
     {
      "nombre": "PRECIO_100",
      "tipo": "texto"
     },
     {
      "nombre": "MUESTRAS",
      "tipo": "texto"
     },
     {
      "nombre": "PLAZO",
      "tipo": "texto"
     },
     {
      "nombre": "ENVIA_ESPANA",
      "tipo": "texto"
     },
     {
      "nombre": "OJO",
      "tipo": "texto"
     },
     {
      "nombre": "CARPETA",
      "tipo": "texto"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "ID_A_TRAVES_DE",
      "tipo": "ref",
      "ref": "PROVEEDORES"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "proveedores_pkey": [
      "ID"
     ],
     "proveedores_id_formato": [
      "ID"
     ],
     "proveedores_id_estado_fkey": [
      "ID_ESTADO"
     ],
     "proveedores_id_prioridad_fkey": [
      "ID_PRIORIDAD"
     ],
     "proveedores_id_tipo_fkey": [
      "ID_TIPO"
     ],
     "proveedores_id_via_fkey": [
      "ID_VIA"
     ],
     "proveedores_id_region_fkey": [
      "ID_REGION"
     ],
     "proveedores_id_a_traves_de_fkey": [
      "ID_A_TRAVES_DE"
     ]
    }
   },
   "OTROS_CONTACTOS": {
    "db": "otros_contactos",
    "clave": "ID",
    "prefijo": "O-",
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
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "otros_contactos_pkey": [
      "ID"
     ],
     "otros_contactos_id_formato": [
      "ID"
     ],
     "otros_contactos_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "PERSONAS": {
    "db": "personas",
    "clave": "ID",
    "prefijo": "PER",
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
      "nombre": "CARGO",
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
      "nombre": "ID_MARCA",
      "tipo": "ref",
      "ref": "MARCAS"
     },
     {
      "nombre": "ID_PROVEEDOR",
      "tipo": "ref",
      "ref": "PROVEEDORES"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "personas_pkey": [
      "ID"
     ],
     "personas_id_formato": [
      "ID"
     ],
     "personas_id_marca_fkey": [
      "ID_MARCA"
     ],
     "personas_id_proveedor_fkey": [
      "ID_PROVEEDOR"
     ]
    }
   },
   "SEGUIMIENTO": {
    "db": "seguimiento",
    "clave": "ID",
    "prefijo": "S-",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha"
     },
     {
      "nombre": "ID_TIPO",
      "tipo": "ref",
      "ref": "TIPOS_SEGUIMIENTO"
     },
     {
      "nombre": "ID_TEMA",
      "tipo": "ref",
      "ref": "TEMAS"
     },
     {
      "nombre": "ID_ESTADO",
      "tipo": "ref",
      "ref": "ESTADOS_TAREA"
     },
     {
      "nombre": "ID_FORMATO",
      "tipo": "ref",
      "ref": "FORMATOS"
     },
     {
      "nombre": "DETALLE",
      "tipo": "texto"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "ID_MARCA",
      "tipo": "ref",
      "ref": "MARCAS"
     },
     {
      "nombre": "ID_PROVEEDOR",
      "tipo": "ref",
      "ref": "PROVEEDORES"
     },
     {
      "nombre": "ID_OTRO",
      "tipo": "ref",
      "ref": "OTROS_CONTACTOS"
     },
     {
      "nombre": "PARA",
      "tipo": "texto"
     },
     {
      "nombre": "ID_REUNION",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "seguimiento_pkey": [
      "ID"
     ],
     "seguimiento_id_formato": [
      "ID"
     ],
     "seguimiento_id_tipo_fkey": [
      "ID_TIPO"
     ],
     "seguimiento_id_tema_fkey": [
      "ID_TEMA"
     ],
     "seguimiento_id_estado_fkey": [
      "ID_ESTADO"
     ],
     "seguimiento_id_formato_fkey": [
      "ID_FORMATO"
     ],
     "seguimiento_id_marca_fkey": [
      "ID_MARCA"
     ],
     "seguimiento_id_proveedor_fkey": [
      "ID_PROVEEDOR"
     ],
     "seguimiento_id_otro_fkey": [
      "ID_OTRO"
     ]
    }
   },
   "DISENOS": {
    "db": "disenos",
    "clave": "ID",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "NOMBRE_DISENO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TECNICA",
      "tipo": "ref",
      "ref": "TECNICAS"
     },
     {
      "nombre": "ID_PROVEEDOR",
      "tipo": "ref",
      "ref": "PROVEEDORES"
     },
     {
      "nombre": "BORDADO_HILO",
      "tipo": "texto"
     },
     {
      "nombre": "ANCHO",
      "tipo": "texto"
     },
     {
      "nombre": "GSM",
      "tipo": "texto"
     },
     {
      "nombre": "GLM",
      "tipo": "texto"
     },
     {
      "nombre": "MARTINDALE",
      "tipo": "texto"
     },
     {
      "nombre": "RAPPORT_ANCHO",
      "tipo": "texto"
     },
     {
      "nombre": "RAPPORT_LARGO",
      "tipo": "texto"
     },
     {
      "nombre": "LAVABLE",
      "tipo": "texto"
     },
     {
      "nombre": "LIMPIEZA_SECO",
      "tipo": "texto"
     },
     {
      "nombre": "USO",
      "tipo": "texto"
     },
     {
      "nombre": "OEKO_TEX",
      "tipo": "texto"
     },
     {
      "nombre": "COSTE_INR",
      "tipo": "numero"
     },
     {
      "nombre": "MARGEN",
      "tipo": "numero"
     },
     {
      "nombre": "PORTADA",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "disenos_pkey": [
      "ID"
     ],
     "disenos_id_tecnica_fkey": [
      "ID_TECNICA"
     ],
     "disenos_id_proveedor_fkey": [
      "ID_PROVEEDOR"
     ]
    }
   },
   "TELAS": {
    "db": "telas",
    "clave": "ID",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_DISENO",
      "tipo": "ref",
      "ref": "DISENOS"
     },
     {
      "nombre": "COLOR",
      "tipo": "texto"
     },
     {
      "nombre": "REF_PROVEEDOR",
      "tipo": "texto"
     },
     {
      "nombre": "ID_ESTADO",
      "tipo": "ref",
      "ref": "ESTADOS_TELA"
     },
     {
      "nombre": "MUESTRA_EN_MANO",
      "tipo": "texto"
     },
     {
      "nombre": "ENLACE_FOTO",
      "tipo": "texto"
     },
     {
      "nombre": "ENLACE_ETIQUETA",
      "tipo": "texto"
     },
     {
      "nombre": "NOTAS",
      "tipo": "texto"
     },
     {
      "nombre": "ID_SIMULACION",
      "tipo": "ref",
      "ref": "SIMULACIONES"
     },
     {
      "nombre": "COSTE_INR",
      "tipo": "numero"
     },
     {
      "nombre": "PORTFOLIO",
      "tipo": "texto"
     },
     {
      "nombre": "ID_DIBUJO",
      "tipo": "ref",
      "ref": "DIBUJOS"
     },
     {
      "nombre": "ID_COLOR",
      "tipo": "ref",
      "ref": "COLORES"
     },
     {
      "nombre": "ID_COLOR_2",
      "tipo": "ref",
      "ref": "COLORES"
     },
     {
      "nombre": "CLASIFICACION",
      "tipo": "lista",
      "valores": [
       "Propuesta",
       "Dudosa",
       "Confirmada"
      ]
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "telas_pkey": [
      "ID"
     ],
     "telas_id_diseno_fkey": [
      "ID_DISENO"
     ],
     "telas_id_estado_fkey": [
      "ID_ESTADO"
     ],
     "telas_id_simulacion_fkey": [
      "ID_SIMULACION"
     ],
     "telas_id_dibujo_fkey": [
      "ID_DIBUJO"
     ],
     "telas_id_color_fkey": [
      "ID_COLOR"
     ],
     "telas_id_color_2_fkey": [
      "ID_COLOR_2"
     ],
     "telas_clasificacion_valores": [
      "CLASIFICACION"
     ]
    }
   },
   "COMPOSICION": {
    "db": "composicion",
    "clave": "ID",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_DISENO",
      "tipo": "ref",
      "ref": "DISENOS"
     },
     {
      "nombre": "ID_FIBRA",
      "tipo": "ref",
      "ref": "FIBRAS"
     },
     {
      "nombre": "PARTE",
      "tipo": "numero"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "composicion_pkey": [
      "ID"
     ],
     "composicion_id_diseno_fkey": [
      "ID_DISENO"
     ],
     "composicion_id_fibra_fkey": [
      "ID_FIBRA"
     ]
    }
   },
   "INTERESES": {
    "db": "intereses",
    "clave": "ID",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_TELA",
      "tipo": "ref",
      "ref": "TELAS"
     },
     {
      "nombre": "ID_MARCA",
      "tipo": "ref",
      "ref": "MARCAS"
     },
     {
      "nombre": "ESTADO",
      "tipo": "lista",
      "valores": [
       "Le interesa",
       "Muestra pedida",
       "Muestra enviada",
       "Le gusta",
       "Descartada"
      ]
     },
     {
      "nombre": "METROS",
      "tipo": "numero"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "intereses_pkey": [
      "ID"
     ],
     "intereses_id_tela_fkey": [
      "ID_TELA"
     ],
     "intereses_id_marca_fkey": [
      "ID_MARCA"
     ],
     "intereses_estado_valores": [
      "ESTADO"
     ]
    }
   },
   "COMPETIDORES": {
    "db": "competidores",
    "clave": "ID",
    "prefijo": "COM",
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
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "competidores_pkey": [
      "ID"
     ],
     "competidores_id_formato": [
      "ID"
     ],
     "competidores_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "COMPARATIVA": {
    "db": "comparativa",
    "clave": "ID",
    "prefijo": "C-",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_MARCA",
      "tipo": "ref",
      "ref": "MARCAS"
     },
     {
      "nombre": "SU_TELA",
      "tipo": "texto"
     },
     {
      "nombre": "USO",
      "tipo": "texto"
     },
     {
      "nombre": "COMPOSICION",
      "tipo": "texto"
     },
     {
      "nombre": "ANCHO",
      "tipo": "texto"
     },
     {
      "nombre": "GSM",
      "tipo": "texto"
     },
     {
      "nombre": "ID_TECNICA",
      "tipo": "ref",
      "ref": "TECNICAS"
     },
     {
      "nombre": "ID_COMPETIDOR",
      "tipo": "ref",
      "ref": "COMPETIDORES"
     },
     {
      "nombre": "DETALLE_COMPETIDOR",
      "tipo": "texto"
     },
     {
      "nombre": "PRECIO_A_BATIR",
      "tipo": "importe"
     },
     {
      "nombre": "ID_TIPO_PRECIO",
      "tipo": "ref",
      "ref": "TIPOS_PRECIO"
     },
     {
      "nombre": "ID_DISENO",
      "tipo": "ref",
      "ref": "DISENOS"
     },
     {
      "nombre": "ID_ESTADO",
      "tipo": "ref",
      "ref": "ESTADOS_COMPARATIVA"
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
     "comparativa_pkey": [
      "ID"
     ],
     "comparativa_id_formato": [
      "ID"
     ],
     "comparativa_id_marca_fkey": [
      "ID_MARCA"
     ],
     "comparativa_id_tecnica_fkey": [
      "ID_TECNICA"
     ],
     "comparativa_id_competidor_fkey": [
      "ID_COMPETIDOR"
     ],
     "comparativa_id_tipo_precio_fkey": [
      "ID_TIPO_PRECIO"
     ],
     "comparativa_id_diseno_fkey": [
      "ID_DISENO"
     ],
     "comparativa_id_estado_fkey": [
      "ID_ESTADO"
     ]
    }
   },
   "PROPUESTAS": {
    "db": "propuestas",
    "clave": "ID",
    "prefijo": "PP-",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_OFERTA",
      "tipo": "ref",
      "ref": "OFERTAS"
     },
     {
      "nombre": "ID_MARCA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "MARCAS"
     },
     {
      "nombre": "ID_TELA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "TELAS"
     },
     {
      "nombre": "PRECIO",
      "tipo": "importe",
      "obligatoria": true
     },
     {
      "nombre": "COSTE",
      "tipo": "importe"
     },
     {
      "nombre": "METROS",
      "tipo": "numero"
     },
     {
      "nombre": "ENVIO",
      "tipo": "importe"
     },
     {
      "nombre": "COBRO_ENVIO",
      "tipo": "lista",
      "valores": [
       "Dentro del precio",
       "Aparte"
      ]
     },
     {
      "nombre": "FECHA",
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
     "propuestas_pkey": [
      "ID"
     ],
     "propuestas_id_formato": [
      "ID"
     ],
     "propuestas_id_oferta_fkey": [
      "ID_OFERTA"
     ],
     "propuestas_id_marca_fkey": [
      "ID_MARCA"
     ],
     "propuestas_id_tela_fkey": [
      "ID_TELA"
     ],
     "propuestas_cobro_envio_valores": [
      "COBRO_ENVIO"
     ]
    }
   },
   "FERIAS": {
    "db": "ferias",
    "clave": "ID",
    "prefijo": "F-",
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
      "nombre": "CIUDAD",
      "tipo": "texto"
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
      "nombre": "PARA_QUE",
      "tipo": "texto"
     },
     {
      "nombre": "ID_PRIORIDAD",
      "tipo": "ref",
      "ref": "PRIORIDADES"
     },
     {
      "nombre": "VOY",
      "tipo": "lista",
      "valores": [
       "Sí",
       "No"
      ]
     },
     {
      "nombre": "CONFIRMADA",
      "tipo": "lista",
      "valores": [
       "Sí",
       "No"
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
     "ferias_pkey": [
      "ID"
     ],
     "ferias_id_formato": [
      "ID"
     ],
     "ferias_id_prioridad_fkey": [
      "ID_PRIORIDAD"
     ],
     "ferias_voy_valores": [
      "VOY"
     ],
     "ferias_confirmada_valores": [
      "CONFIRMADA"
     ]
    }
   },
   "DOCUMENTOS": {
    "db": "documentos",
    "clave": "ID",
    "prefijo": "DOC-",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "TEMA",
      "tipo": "texto"
     },
     {
      "nombre": "NOMBRE",
      "tipo": "texto",
      "obligatoria": true
     },
     {
      "nombre": "PARA_QUE",
      "tipo": "texto"
     },
     {
      "nombre": "ENLACE",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "documentos_pkey": [
      "ID"
     ],
     "documentos_id_formato": [
      "ID"
     ]
    }
   },
   "REFERENTES": {
    "db": "referentes",
    "clave": "ID",
    "prefijo": "R-",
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
      "tipo": "texto"
     },
     {
      "nombre": "DONDE",
      "tipo": "texto"
     },
     {
      "nombre": "WEB",
      "tipo": "texto"
     },
     {
      "nombre": "QUE_HACEN",
      "tipo": "texto"
     },
     {
      "nombre": "POR_QUE",
      "tipo": "texto"
     },
     {
      "nombre": "CONTACTO",
      "tipo": "texto"
     },
     {
      "nombre": "OTROS",
      "tipo": "texto"
     },
     {
      "nombre": "LOG",
      "tipo": "log"
     }
    ],
    "restricciones": {
     "referentes_pkey": [
      "ID"
     ],
     "referentes_id_formato": [
      "ID"
     ]
    }
   },
   "AJUSTES": {
    "db": "ajustes",
    "clave": "ID",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "RUPIAS_POR_EURO",
      "tipo": "numero"
     },
     {
      "nombre": "MARGEN",
      "tipo": "numero"
     },
     {
      "nombre": "ARANCEL",
      "tipo": "numero"
     },
     {
      "nombre": "GANANCIA_MINIMA",
      "tipo": "importe"
     }
    ],
    "restricciones": {
     "ajustes_pkey": [
      "ID"
     ]
    }
   },
   "PRODUCTOS": {
    "db": "productos",
    "clave": "ID",
    "prefijo": "PRD",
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
      "nombre": "GSM_DESDE",
      "tipo": "numero",
      "obligatoria": true
     },
     {
      "nombre": "GSM_HASTA",
      "tipo": "numero",
      "obligatoria": true
     },
     {
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "productos_pkey": [
      "ID"
     ],
     "productos_id_formato": [
      "ID"
     ],
     "productos_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "BASES": {
    "db": "bases",
    "clave": "ID",
    "prefijo": "BAS",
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
      "nombre": "COMPOSICION",
      "tipo": "texto"
     },
     {
      "nombre": "ANCHO",
      "tipo": "texto"
     },
     {
      "nombre": "GSM_DESDE",
      "tipo": "numero"
     },
     {
      "nombre": "GSM_HASTA",
      "tipo": "numero"
     },
     {
      "nombre": "ORDEN",
      "tipo": "numero"
     }
    ],
    "restricciones": {
     "bases_pkey": [
      "ID"
     ],
     "bases_id_formato": [
      "ID"
     ],
     "bases_nombre_key": [
      "NOMBRE"
     ]
    }
   },
   "OFERTAS": {
    "db": "ofertas",
    "clave": "ID",
    "columnas": [
     {
      "nombre": "ID",
      "tipo": "id",
      "obligatoria": true
     },
     {
      "nombre": "ID_MARCA",
      "tipo": "ref",
      "obligatoria": true,
      "ref": "MARCAS"
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha"
     },
     {
      "nombre": "ENVIO",
      "tipo": "importe"
     },
     {
      "nombre": "COBRO_ENVIO",
      "tipo": "lista",
      "valores": [
       "Dentro del precio",
       "Aparte"
      ]
     },
     {
      "nombre": "IDIOMA",
      "tipo": "lista",
      "valores": [
       "Español",
       "Inglés"
      ]
     },
     {
      "nombre": "ANTICIPO",
      "tipo": "numero"
     },
     {
      "nombre": "RESTO",
      "tipo": "lista",
      "valores": [
       "Al recibir las telas",
       "Antes del envío",
       "A 30 días de la entrega"
      ]
     },
     {
      "nombre": "SEMANAS",
      "tipo": "numero"
     },
     {
      "nombre": "VALIDEZ",
      "tipo": "numero"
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
     "ofertas_pkey": [
      "ID"
     ],
     "ofertas_id_formato": [
      "ID"
     ],
     "ofertas_id_marca_fkey": [
      "ID_MARCA"
     ],
     "ofertas_cobro_envio_valores": [
      "COBRO_ENVIO"
     ],
     "ofertas_idioma_valores": [
      "IDIOMA"
     ],
     "ofertas_resto_valores": [
      "RESTO"
     ]
    }
   },
   "INTERESADOS": {
    "db": "interesados",
    "clave": "ID",
    "prefijo": "INT",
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
      "nombre": "MARCA",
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
      "nombre": "NOTA",
      "tipo": "texto"
     },
     {
      "nombre": "TELAS",
      "tipo": "texto"
     },
     {
      "nombre": "IDIOMA",
      "tipo": "lista",
      "valores": [
       "es",
       "en"
      ]
     },
     {
      "nombre": "FECHA",
      "tipo": "fecha_hora"
     }
    ],
    "restricciones": {
     "interesados_pkey": [
      "ID"
     ],
     "interesados_id_formato": [
      "ID"
     ],
     "interesados_idioma_valores": [
      "IDIOMA"
     ]
    }
   }
  }
 }
};
