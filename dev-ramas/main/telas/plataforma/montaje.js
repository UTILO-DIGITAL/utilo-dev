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
   "id": "TELAS",
   "modulo": "listado",
   "titulo": "Mis telas",
   "icono": "<path d=\"M4 5h12a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h12\"/><path d=\"M4 5v14\"/>",
   "web": "nucleo/secciones/listado.js",
   "version": "d4a0ec7405",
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
     "ID_DISENO.ID_TECNICA",
     "ID_DISENO.ID_PROVEEDOR",
     "REF_PROVEEDOR",
     "FIBRAS",
     "PORTFOLIO",
     "ID_ESTADO"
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
     "ID_DISENO.ID_TECNICA": {
      "titulo": "Técnica"
     },
     "ID_DISENO.ANCHO": {
      "titulo": "Ancho (cm)",
      "unidad": "cm"
     },
     "ID_DISENO.GSM": {
      "titulo": "Peso (g/m²)",
      "unidad": "g/m²"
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
      "ayuda": "Lo que cobra el proveedor por metro, sin el envío. Vale para todos sus colores."
     },
     "COSTE_INR": {
      "titulo": "Este color cuesta",
      "tipo": "numero",
      "unidad": "₹/m",
      "privado": true,
      "ayuda": "Solo si este color cuesta distinto de su diseño; vacío, el del diseño."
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
      "envio": "$ENVIO",
      "titulo": "Te cuesta con el envío",
      "tipo": "importe",
      "unidad": "€/m",
      "privado": true,
      "calculo": [
       "redondear",
       [
        "+",
        [
         "/",
         "COSTE",
         "$RUPIAS"
        ],
        "$ENVIO"
       ],
       2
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
       "+ envío",
       {
        "calculo": "$ENVIO"
       }
      ],
      "ayuda": "El coste del proveedor en euros más el envío y el arancel de Ajustes. El precio para cada cliente lo pones tú."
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
      "titulo": "Coste del proveedor (sin envío)",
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
       "ID_DISENO.ID_TECNICA",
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
        "tipo": "porcentaje"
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
      ]
     },
     {
      "titulo": "Precios propuestos",
      "tabla": "PROPUESTAS",
      "campo": "ID_TELA",
      "con": "ID",
      "siHay": true,
      "orden": "-FECHA",
      "max": 5,
      "quitar": "admin",
      "nombre": "ID_MARCA",
      "columnas": [
       "ID_MARCA",
       "PRECIO",
       "FECHA",
       "NOTAS"
      ],
      "campos": {
       "ID_MARCA": {
        "titulo": "Marca"
       },
       "PRECIO": {
        "titulo": "Precio",
        "tipo": "importe",
        "unidad": "€/m"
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
      "texto": "Tus telas en fotos, con lo que te cuesta cada una con el envío. Toca una para ver su ficha.",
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
        "COLOR",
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
      "texto": "Tu catálogo, color por color, con lo que te cuesta cada una con el envío.",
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
      "titulo": "Sin coste",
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
     "ID_DISENO.COSTE_INR"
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
        "precio propuesto",
        "precios propuestos"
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
      "titulo": "Calcular precio",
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
     "ID_DISENO.ID_TECNICA",
     "ID_DISENO.ID_PROVEEDOR",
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
     "ENVIO": {
      "tabla": "AJUSTES",
      "fila": "AJUSTES",
      "columna": "ENVIO_ARANCEL"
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
    "PREFERENCIAS": "",
    "_refs": {
     "TELAS": {
      "ID_DISENO": "DISENOS",
      "ID_ESTADO": "ESTADOS_TELA",
      "ID_SIMULACION": "SIMULACIONES"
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
      "ID_COMPETIDOR": "COMPETIDORES",
      "ID_TIPO_PRECIO": "TIPOS_PRECIO",
      "ID_DISENO": "DISENOS",
      "ID_ESTADO": "ESTADOS_COMPARATIVA"
     },
     "PROPUESTAS": {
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
     "FIBRAS": {},
     "MARCAS": {
      "ID_FASE": "FASES",
      "ID_TIPO_MARCA": "TIPOS_MARCA",
      "ID_PRIORIDAD": "PRIORIDADES",
      "ID_VIA": "VIAS"
     },
     "COMPETIDORES": {},
     "TIPOS_PRECIO": {},
     "ESTADOS_COMPARATIVA": {},
     "FACTURAS": {
      "ID_CONTRAPARTE": "CONTRAPARTES"
     },
     "TECNICAS": {},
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
    }
   },
   "api": [],
   "base": "LISTADO"
  },
  {
   "id": "PRECIO",
   "modulo": "precio",
   "titulo": "Calcular precio",
   "icono": "<rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"2\"/><path d=\"M8 7h8\"/><path d=\"M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18h.01M12 18h4\"/>",
   "web": "telas/secciones/precio.js",
   "version": "f1989a4372",
   "perfiles": [
    "equipo"
   ],
   "config": {},
   "api": []
  },
  {
   "id": "FERIAS",
   "modulo": "listado",
   "titulo": "Ferias",
   "icono": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/>",
   "web": "nucleo/secciones/listado.js",
   "version": "d4a0ec7405",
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
      "enBlanco": true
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
    "PREFERENCIAS": "",
    "_refs": {
     "FERIAS": {
      "ID_PRIORIDAD": "PRIORIDADES"
     },
     "PRIORIDADES": {}
    }
   },
   "api": [],
   "base": "LISTADO"
  },
  {
   "id": "DOCUMENTOS",
   "modulo": "listado",
   "titulo": "Documentos",
   "icono": "<path d=\"M6 3h8l4 4v14H6z\"/><path d=\"M14 3v4h4M9 12h6M9 16h6\"/>",
   "web": "nucleo/secciones/listado.js",
   "version": "d4a0ec7405",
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
    "PREFERENCIAS": "",
    "_refs": {
     "DOCUMENTOS": {}
    }
   },
   "api": [],
   "base": "LISTADO"
  },
  {
   "id": "REFERENTES",
   "modulo": "listado",
   "titulo": "Referentes",
   "icono": "<circle cx=\"11\" cy=\"11\" r=\"6\"/><path d=\"M20 20l-4.5-4.5\"/>",
   "web": "nucleo/secciones/listado.js",
   "version": "d4a0ec7405",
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
    "PREFERENCIAS": "",
    "_refs": {
     "REFERENTES": {}
    }
   },
   "api": [],
   "base": "LISTADO"
  },
  {
   "id": "PEDIDOS",
   "modulo": "economia5",
   "titulo": "Pedidos",
   "icono": "<path d=\"M9 4h6v3H9z\"/><path d=\"M7 5.5H5v15h14v-15h-2M8.5 11.5h7M8.5 15.5h5\"/>",
   "web": "nucleo/secciones/economia.js",
   "version": "3ec8d94b22",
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
    "ALTA_CONTRAPARTE": [],
    "SERIE_EMITIDAS": "FE.",
    "SERIE_RECTIFICATIVAS": "FR.",
    "REPARTO": "",
    "PREPARA_PRESUPUESTO": "",
    "MEDIDAS": {},
    "PESTANAS": "VENTAS",
    "AYUDA": "Lo que te ha pedido cada marca: en qué paso va, lo que te debe y lo que has ganado, sin IVA.",
    "FACTURA_LINEAS": "No",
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
       "ID_SIMULACION": "SIMULACIONES"
      },
      "DISENOS": {
       "ID_TECNICA": "TECNICAS",
       "ID_PROVEEDOR": "PROVEEDORES"
      },
      "ESTADOS_TELA": {},
      "SIMULACIONES": {},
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
    "MONEDAS": {},
    "FACTURA_CARPETA": "",
    "_refs": {
     "DESGLOSE": "VENTAS"
    }
   },
   "api": [],
   "base": "ECONOMIA",
   "cubos": [
    "tickets"
   ]
  },
  {
   "id": "ECONOMIA",
   "modulo": "economia5",
   "titulo": "Economía",
   "icono": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M15.5 8.6a4 4 0 1 0 0 6.8M7.5 10.5h6M7.5 13.5h6\"/>",
   "web": "nucleo/secciones/economia.js",
   "version": "3ec8d94b22",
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
       "ID_SIMULACION": "SIMULACIONES"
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
      "redondear",
      [
       "+",
       [
        "/",
        [
         "o",
         "COSTE_INR",
         "ID_DISENO.COSTE_INR"
        ],
        "$RUPIAS"
       ],
       "$ENVIO"
      ],
      2
     ],
     "_envioCoste": "$ENVIO",
     "_valores": {
      "RUPIAS": {
       "tabla": "AJUSTES",
       "fila": "AJUSTES",
       "columna": "RUPIAS_POR_EURO"
      },
      "ENVIO": {
       "tabla": "AJUSTES",
       "fila": "AJUSTES",
       "columna": "ENVIO_ARANCEL"
      }
     }
    },
    "VENTAS": "VENTAS",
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
   "api": [],
   "cubos": [
    "tickets"
   ]
  },
  {
   "id": "CATALOGO",
   "modulo": "catalogo5",
   "titulo": "Catálogo para marcas",
   "icono": "<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/>",
   "web": "telas/secciones/catalogo.js",
   "version": "0cabc2cd64",
   "perfiles": [
    "equipo"
   ],
   "config": {},
   "api": [
    "catalogo_telas"
   ],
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
     "propuestas_id_marca_fkey": [
      "ID_MARCA"
     ],
     "propuestas_id_tela_fkey": [
      "ID_TELA"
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
      "nombre": "ENVIO_ARANCEL",
      "tipo": "importe"
     }
    ],
    "restricciones": {
     "ajustes_pkey": [
      "ID"
     ]
    }
   }
  }
 }
};
