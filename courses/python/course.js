/* =========================================================
   Curso: Python de cero a experto
   - Los ejemplos de código Python se pueden ejecutar y editar
     en el navegador (runnable: true). Usa run: false en un
     concepto si el ejemplo no corre en el navegador.
   - Cada módulo tiene un ejercicio autocorregido (lab) que
     usa check(condición, "mensaje") en los tests.
   ========================================================= */
registerCourse({
  id: "python",
  title: "Python",
  icon: "🐍",
  colors: ["#3776ab", "#ffd43b"],
  tagline: "De cero a experto, con código que ejecutas en el navegador.",
  description: "Fundamentos, programación orientada a objetos, Python idiomático, testing, concurrencia y rendimiento. Cada módulo trae un ejercicio que se califica solo.",
  runnable: true,
  modules: [
    /* ======================= PRINCIPIANTE ======================= */
    {
      id: "p1", num: 1, level: "principiante", icon: "🌱", colors: ["#22c55e", "#84cc16"],
      title: "Fundamentos",
      short: "Variables, tipos de datos, operadores, strings y f-strings.",
      widget: "py",
      concepts: [
        {
          title: "Variables y tipos de datos",
          body: `
<p>Una <strong>variable</strong> es un nombre que apunta a un valor. Python es de <strong>tipado dinámico</strong>: no declaras el tipo, se deduce del valor.</p>
<ul>
  <li><code>int</code> enteros, <code>float</code> decimales, <code>str</code> texto, <code>bool</code> <code>True</code>/<code>False</code>, <code>None</code> ausencia de valor.</li>
  <li><code>type(x)</code> te dice el tipo; <code>int()</code>, <code>float()</code>, <code>str()</code> convierten.</li>
  <li>Convención de nombres: <code>snake_case</code>.</li>
</ul>
<div class="tip"><b>Pruébalo:</b> los ejemplos de este curso tienen botón <b>▶ Ejecutar</b> y puedes editarlos antes de correrlos.</div>`,
          code: { lang: "python", src: `nombre = "Raúl"
edad = 30
altura = 1.75
es_dev = True
mascota = None

print(type(nombre), type(edad), type(altura), type(es_dev), type(mascota))

# Conversión de tipos
precio_texto = "45000"
precio = int(precio_texto)
print(precio + 5000)` }
        },
        {
          title: "Operadores",
          body: `
<ul>
  <li><strong>Aritméticos:</strong> <code>+ - * /</code>, división entera <code>//</code>, módulo (residuo) <code>%</code>, potencia <code>**</code>.</li>
  <li><strong>Comparación:</strong> <code>== != &lt; &gt; &lt;= &gt;=</code> devuelven <code>bool</code>.</li>
  <li><strong>Lógicos:</strong> <code>and</code>, <code>or</code>, <code>not</code>.</li>
  <li><strong>Asignación compuesta:</strong> <code>x += 1</code>.</li>
</ul>
<div class="tip"><b>Ojo:</b> <code>/</code> siempre devuelve <code>float</code> (<code>10 / 2 = 5.0</code>).</div>`,
          code: { lang: "python", src: `print(17 / 5)    # 3.4
print(17 // 5)   # 3  (división entera)
print(17 % 5)    # 2  (residuo)
print(2 ** 10)   # 1024

edad = 20
tiene_cedula = True
print(edad >= 18 and tiene_cedula)

contador = 0
contador += 5
print(contador)` }
        },
        {
          title: "Strings y f-strings",
          body: `
<p>Los strings son <strong>inmutables</strong> y se pueden indexar y recortar (<em>slicing</em>) con <code>[inicio:fin:paso]</code>.</p>
<ul>
  <li>Métodos útiles: <code>.upper()</code>, <code>.lower()</code>, <code>.strip()</code>, <code>.split()</code>, <code>.replace()</code>, <code>.startswith()</code>.</li>
  <li><strong>f-strings</strong>: <code>f"Hola {nombre}"</code>, con formato: <code>{valor:.2f}</code>, <code>{valor:,}</code>.</li>
</ul>`,
          code: { lang: "python", src: `lenguaje = "  Python es genial  "
limpio = lenguaje.strip()
print(limpio.upper())
print(limpio[0:6])      # "Python"
print(limpio[::-1])     # al revés
print(limpio.split())   # lista de palabras

saldo = 1234567.891
print(f"Saldo: \${saldo:,.2f}")
print(f"{'Total':<10}|{42:>6}")` }
        },
        {
          title: "Entrada, salida y comentarios",
          body: `
<ul>
  <li><code>print()</code> acepta varios valores, <code>sep=</code> y <code>end=</code>.</li>
  <li><code>input()</code> lee texto del usuario (siempre devuelve <code>str</code>): conviértelo con <code>int()</code> o <code>float()</code>.</li>
  <li>Comentarios con <code>#</code>; docstrings con triple comilla para documentar.</li>
</ul>`,
          code: { lang: "python", run: false, src: `# En tu terminal:
nombre = input("¿Cómo te llamas? ")
edad = int(input("¿Edad? "))
print("Hola", nombre, "el próximo año tendrás", edad + 1, sep=" | ")` }
        }
      ],
      lab: {
        title: "Calcula el total con IVA",
        prompt: `<p>Tienes <code>precio = 45000</code>. Crea:</p>
<ul><li><code>iva</code>: el 19 % del precio, como entero (<code>int</code>).</li>
<li><code>total</code>: precio + iva.</li>
<li><code>mensaje</code>: un f-string exactamente así: <code>"Total a pagar: 53550"</code></li></ul>`,
        starter: `precio = 45000

iva = 0      # 👈 calcula el 19 %
total = 0
mensaje = ""

print(mensaje)
`,
        tests: `check(iva == 8550, "iva es 8550")
check(isinstance(iva, int), "iva es un int")
check(total == 53550, "total es 53550")
check(mensaje == "Total a pagar: 53550", 'mensaje es "Total a pagar: 53550"')`,
        hint: "Multiplica por 0.19 y envuelve en <code>int()</code>. Para el mensaje: <code>f\"Total a pagar: {total}\"</code>.",
        solution: `precio = 45000

iva = int(precio * 0.19)
total = precio + iva
mensaje = f"Total a pagar: {total}"

print(mensaje)
`
      }
    },
    {
      id: "p2", num: 2, level: "principiante", icon: "🔀", colors: ["#06b6d4", "#3b82f6"],
      title: "Control de flujo",
      short: "Condicionales, bucles for y while, range, break/continue y match.",
      widget: "py",
      concepts: [
        {
          title: "Condicionales: if, elif, else",
          body: `
<p>Python usa la <strong>indentación</strong> (4 espacios) para definir bloques, no llaves.</p>
<ul>
  <li>Valores "falsy": <code>0</code>, <code>""</code>, <code>[]</code>, <code>{}</code>, <code>None</code>, <code>False</code>.</li>
  <li>Operador ternario: <code>a if condicion else b</code>.</li>
</ul>`,
          code: { lang: "python", src: `saldo = 150000
compra = 200000

if compra <= saldo:
    print("Compra aprobada")
elif compra <= saldo * 1.5:
    print("Compra con sobregiro")
else:
    print("Fondos insuficientes")

estado = "activo" if saldo > 0 else "en cero"
print(estado)

carrito = []
if not carrito:
    print("El carrito está vacío")` }
        },
        {
          title: "Bucle for y range",
          body: `
<ul>
  <li><code>for</code> recorre cualquier <strong>iterable</strong>: listas, strings, rangos, diccionarios…</li>
  <li><code>range(inicio, fin, paso)</code> genera números (el fin no se incluye).</li>
  <li><code>enumerate()</code> te da índice y valor; <code>zip()</code> recorre varias listas a la vez.</li>
</ul>`,
          code: { lang: "python", src: `for i in range(1, 6):
    print(i, end=" ")
print()

frutas = ["mango", "lulo", "guanábana"]
for i, fruta in enumerate(frutas, start=1):
    print(i, fruta)

precios = [3000, 2500, 8000]
for fruta, precio in zip(frutas, precios):
    print(f"{fruta}: \${precio}")` }
        },
        {
          title: "while, break y continue",
          body: `
<ul>
  <li><code>while</code> repite mientras la condición sea verdadera. Asegúrate de que en algún momento sea falsa.</li>
  <li><code>break</code> sale del bucle; <code>continue</code> salta a la siguiente vuelta.</li>
  <li><code>for ... else</code>: el <code>else</code> corre si el bucle no terminó con <code>break</code>.</li>
</ul>`,
          code: { lang: "python", src: `ahorro = 0
mes = 0
while ahorro < 1_000_000:
    mes += 1
    ahorro += 180_000
print(f"Meta alcanzada en {mes} meses")

for n in range(1, 10):
    if n % 2 == 0:
        continue      # salta los pares
    if n > 7:
        break
    print(n, end=" ")` }
        },
        {
          title: "match (pattern matching)",
          body: `
<p>Desde Python 3.10, <code>match</code> compara un valor contra <strong>patrones</strong>: literales, tuplas, diccionarios y clases. El <code>_</code> es el caso por defecto.</p>`,
          code: { lang: "python", src: `def describir(comando):
    match comando.split():
        case ["saldo"]:
            return "Consultando saldo"
        case ["transferir", monto, "a", destino]:
            return f"Transferir {monto} a {destino}"
        case ["salir" | "exit"]:
            return "Adiós"
        case _:
            return "Comando no reconocido"

print(describir("saldo"))
print(describir("transferir 50000 a Ana"))
print(describir("volar"))` }
        }
      ],
      lab: {
        title: "FizzBuzz",
        prompt: `<p>Crea una lista <code>resultado</code> con los números del 1 al 15, pero:</p>
<ul><li>Múltiplos de 3 → <code>"Fizz"</code></li><li>Múltiplos de 5 → <code>"Buzz"</code></li>
<li>Múltiplos de ambos → <code>"FizzBuzz"</code></li><li>El resto → el número (int)</li></ul>`,
        starter: `resultado = []

for n in range(1, 16):
    # 👈 tu lógica aquí
    resultado.append(n)

print(resultado)
`,
        tests: `check(len(resultado) == 15, "la lista tiene 15 elementos")
check(resultado[2] == "Fizz", "3 → Fizz")
check(resultado[4] == "Buzz", "5 → Buzz")
check(resultado[14] == "FizzBuzz", "15 → FizzBuzz")
check(resultado[0] == 1 and resultado[6] == 7, "los demás son números")`,
        hint: "Revisa primero el caso de <code>n % 15 == 0</code> (o <code>n % 3 == 0 and n % 5 == 0</code>) antes que los otros.",
        solution: `resultado = []

for n in range(1, 16):
    if n % 15 == 0:
        resultado.append("FizzBuzz")
    elif n % 3 == 0:
        resultado.append("Fizz")
    elif n % 5 == 0:
        resultado.append("Buzz")
    else:
        resultado.append(n)

print(resultado)
`
      }
    },
    {
      id: "p3", num: 3, level: "principiante", icon: "📦", colors: ["#f59e0b", "#f97316"],
      title: "Colecciones",
      short: "Listas, tuplas, diccionarios y conjuntos: cuándo usar cada uno.",
      widget: "py",
      concepts: [
        {
          title: "Listas",
          body: `
<p>Secuencias <strong>ordenadas y mutables</strong>. Admiten cualquier tipo.</p>
<ul>
  <li>Agregar: <code>append</code>, <code>extend</code>, <code>insert</code>. Quitar: <code>pop</code>, <code>remove</code>.</li>
  <li>Ordenar: <code>lista.sort()</code> (modifica) o <code>sorted(lista)</code> (nueva lista).</li>
  <li>Slicing igual que strings: <code>lista[1:3]</code>, <code>lista[-1]</code>.</li>
</ul>`,
          code: { lang: "python", src: `gastos = [45000, 12000, 98000]
gastos.append(30000)
gastos.extend([5000, 7000])
print(gastos)

print("Mayor:", max(gastos), "Total:", sum(gastos))
print("Ordenados:", sorted(gastos, reverse=True))
print("Últimos 2:", gastos[-2:])

ultimo = gastos.pop()
print("Saqué", ultimo, "→", gastos)` }
        },
        {
          title: "Tuplas y desempaquetado",
          body: `
<p>Las <strong>tuplas</strong> son como listas pero <strong>inmutables</strong>: ideales para datos que no cambian (coordenadas, registros).</p>
<p>El <strong>desempaquetado</strong> asigna varios valores a la vez, incluso con <code>*resto</code>.</p>`,
          code: { lang: "python", src: `punto = (4.71, -74.07)
lat, lon = punto
print(lat, lon)

a, b = 1, 2
a, b = b, a       # intercambio sin variable temporal
print(a, b)

primero, *medio, ultimo = [10, 20, 30, 40, 50]
print(primero, medio, ultimo)` }
        },
        {
          title: "Diccionarios",
          body: `
<p>Pares <strong>clave → valor</strong>. Búsqueda por clave muy rápida (O(1)).</p>
<ul>
  <li><code>d.get(clave, defecto)</code> evita <code>KeyError</code>.</li>
  <li>Recorre con <code>.items()</code>, <code>.keys()</code>, <code>.values()</code>.</li>
  <li>Unir: <code>{**a, **b}</code> o <code>a | b</code>.</li>
</ul>`,
          code: { lang: "python", src: `usuario = {"nombre": "Raúl", "ciudad": "Zipaquirá", "skills": ["Kotlin", "RN"]}
usuario["skills"].append("Python")
usuario["rol"] = "AI Engineer"

print(usuario.get("edad", "no registrada"))
for clave, valor in usuario.items():
    print(f"{clave}: {valor}")

conteo = {}
for letra in "banana":
    conteo[letra] = conteo.get(letra, 0) + 1
print(conteo)` }
        },
        {
          title: "Conjuntos (set)",
          body: `
<p>Colección <strong>sin duplicados y sin orden</strong>. Perfecta para eliminar repetidos y hacer operaciones de conjuntos.</p>
<ul><li>Unión <code>|</code>, intersección <code>&amp;</code>, diferencia <code>-</code>.</li>
<li>Comprobar pertenencia (<code>in</code>) es mucho más rápido que en una lista.</li></ul>`,
          code: { lang: "python", src: `correos = ["a@x.com", "b@x.com", "a@x.com"]
unicos = set(correos)
print(unicos, len(unicos))

python = {"Ana", "Luis", "Raúl"}
docker = {"Raúl", "Sofía"}
print("Ambos:", python & docker)
print("Alguno:", python | docker)
print("Solo Python:", python - docker)` }
        }
      ],
      lab: {
        title: "Contador de palabras",
        prompt: `<p>Con el <code>texto</code> dado, crea:</p>
<ul><li><code>frecuencias</code>: diccionario palabra → veces que aparece (en minúsculas).</li>
<li><code>unicas</code>: un <code>set</code> con las palabras distintas.</li>
<li><code>top</code>: la palabra más repetida.</li></ul>`,
        starter: `texto = "El agente usa tools y el agente observa el resultado de las tools"

palabras = texto.lower().split()
frecuencias = {}
unicas = set()
top = ""

print(frecuencias, top)
`,
        tests: `check(frecuencias.get("el") == 3, '"el" aparece 3 veces')
check(frecuencias.get("tools") == 2, '"tools" aparece 2 veces')
check(isinstance(unicas, set) and len(unicas) == 9, "unicas es un set con 9 palabras")
check(top == "el", 'la palabra más repetida es "el"')`,
        hint: "Usa <code>frecuencias.get(p, 0) + 1</code> en un for; para el top: <code>max(frecuencias, key=frecuencias.get)</code>.",
        solution: `texto = "El agente usa tools y el agente observa el resultado de las tools"

palabras = texto.lower().split()
frecuencias = {}
for p in palabras:
    frecuencias[p] = frecuencias.get(p, 0) + 1
unicas = set(palabras)
top = max(frecuencias, key=frecuencias.get)

print(frecuencias, top)
`
      }
    },
    {
      id: "p4", num: 4, level: "principiante", icon: "🧩", colors: ["#a855f7", "#ec4899"],
      title: "Funciones",
      short: "def, parámetros por defecto, *args/**kwargs, alcance y lambdas.",
      widget: "py",
      concepts: [
        {
          title: "Definir funciones",
          body: `
<ul>
  <li><code>def nombre(parametros):</code> y <code>return</code> para devolver. Sin <code>return</code> devuelve <code>None</code>.</li>
  <li><strong>Parámetros por defecto</strong> y <strong>argumentos por nombre</strong> hacen las llamadas más claras.</li>
  <li>Puedes devolver varios valores (en realidad una tupla).</li>
</ul>
<div class="tip"><b>Trampa clásica:</b> nunca uses una lista como valor por defecto (<code>def f(x=[])</code>); usa <code>None</code>.</div>`,
          code: { lang: "python", src: `def cuota_mensual(monto, tasa_anual=0.24, meses=12):
    """Calcula la cuota de un préstamo con interés compuesto mensual."""
    i = tasa_anual / 12
    return monto * i / (1 - (1 + i) ** -meses)

print(round(cuota_mensual(5_000_000)))
print(round(cuota_mensual(5_000_000, meses=24)))

def min_max(numeros):
    return min(numeros), max(numeros)

menor, mayor = min_max([4, 9, 1, 7])
print(menor, mayor)` }
        },
        {
          title: "*args y **kwargs",
          body: `
<ul>
  <li><code>*args</code> recibe cualquier número de argumentos posicionales como <strong>tupla</strong>.</li>
  <li><code>**kwargs</code> recibe argumentos con nombre como <strong>diccionario</strong>.</li>
  <li>Al llamar, <code>*lista</code> y <code>**dic</code> los "desempaquetan".</li>
</ul>`,
          code: { lang: "python", src: `def total(*montos, descuento=0):
    return sum(montos) * (1 - descuento)

print(total(1000, 2000, 3000))
print(total(1000, 2000, descuento=0.1))

def crear_usuario(**datos):
    return {"activo": True, **datos}

print(crear_usuario(nombre="Ana", rol="admin"))

valores = [5, 10]
print(total(*valores))` }
        },
        {
          title: "Alcance (scope) y regla LEGB",
          body: `
<p>Python busca un nombre en este orden: <strong>L</strong>ocal → <strong>E</strong>nclosing (función que contiene) → <strong>G</strong>lobal → <strong>B</strong>uilt-in.</p>
<ul><li>Para modificar una variable global dentro de una función necesitas <code>global</code> (evítalo).</li>
<li><code>nonlocal</code> modifica una variable de la función que te contiene: base de los <strong>closures</strong>.</li></ul>`,
          code: { lang: "python", src: `def crear_contador():
    cuenta = 0
    def incrementar():
        nonlocal cuenta
        cuenta += 1
        return cuenta
    return incrementar

contar = crear_contador()
contar(); contar()
print(contar())   # 3: la función "recuerda" cuenta` }
        },
        {
          title: "Lambdas y funciones de orden superior",
          body: `
<p>Las funciones son objetos: se pasan como argumento. Una <strong>lambda</strong> es una función anónima de una sola expresión.</p>
<ul><li><code>sorted(lista, key=...)</code>, <code>map</code>, <code>filter</code>, <code>max(..., key=...)</code>.</li></ul>`,
          code: { lang: "python", src: `productos = [("teclado", 120000), ("mouse", 45000), ("monitor", 780000)]

print(sorted(productos, key=lambda p: p[1]))
print(max(productos, key=lambda p: p[1])[0])

precios = [p[1] for p in productos]
con_iva = list(map(lambda x: round(x * 1.19), precios))
caros = list(filter(lambda x: x > 100000, precios))
print(con_iva, caros)` }
        }
      ],
      lab: {
        title: "Funciones de notas",
        prompt: `<p>Escribe dos funciones:</p>
<ul><li><code>promedio(*notas)</code>: devuelve el promedio redondeado a 1 decimal. Si no recibe notas, devuelve <code>0</code>.</li>
<li><code>aprobo(*notas, minimo=3.0)</code>: devuelve <code>True</code> si el promedio es mayor o igual al mínimo.</li></ul>`,
        starter: `def promedio(*notas):
    pass


def aprobo(*notas, minimo=3.0):
    pass


print(promedio(4.5, 3.0, 2.8), aprobo(4.5, 3.0, 2.8))
`,
        tests: `check(promedio(4.5, 3.0, 2.8) == 3.4, "promedio(4.5, 3.0, 2.8) == 3.4")
check(promedio() == 0, "promedio() sin notas devuelve 0")
check(aprobo(4.5, 3.0, 2.8) is True, "aprobo(4.5, 3.0, 2.8) es True")
check(aprobo(4.0, 4.0, minimo=4.5) is False, "respeta el parámetro minimo")`,
        hint: "Dentro de la función <code>notas</code> es una tupla: <code>if not notas: return 0</code> y luego <code>round(sum(notas) / len(notas), 1)</code>.",
        solution: `def promedio(*notas):
    if not notas:
        return 0
    return round(sum(notas) / len(notas), 1)


def aprobo(*notas, minimo=3.0):
    return promedio(*notas) >= minimo


print(promedio(4.5, 3.0, 2.8), aprobo(4.5, 3.0, 2.8))
`
      }
    },

    /* ======================= INTERMEDIO ======================= */
    {
      id: "p5", num: 5, level: "intermedio", icon: "🏛️", colors: ["#6366f1", "#8b5cf6"],
      title: "Programación orientada a objetos",
      short: "Clases, herencia, métodos mágicos, @property y dataclasses.",
      widget: "py",
      concepts: [
        {
          title: "Clases y objetos",
          body: `
<p>Una <strong>clase</strong> es un molde; un <strong>objeto</strong> es una instancia. <code>__init__</code> inicializa el objeto y <code>self</code> es la referencia a la instancia.</p>
<ul><li><strong>Atributos de instancia</strong> (<code>self.x</code>) vs. <strong>de clase</strong> (compartidos).</li>
<li><code>@classmethod</code> recibe la clase (útil para constructores alternativos); <code>@staticmethod</code> no recibe nada.</li></ul>`,
          code: { lang: "python", src: `class Tarjeta:
    franquicia = "Visa"          # atributo de clase

    def __init__(self, titular, cupo):
        self.titular = titular
        self.cupo = cupo
        self.deuda = 0

    def comprar(self, monto):
        if self.deuda + monto > self.cupo:
            return False
        self.deuda += monto
        return True

    @classmethod
    def basica(cls, titular):
        return cls(titular, 1_000_000)

t = Tarjeta.basica("Raúl")
print(t.comprar(400_000), t.comprar(700_000), t.deuda)` }
        },
        {
          title: "Herencia y super()",
          body: `
<p>Una subclase hereda atributos y métodos y puede <strong>sobrescribirlos</strong>. <code>super()</code> llama a la implementación de la clase padre.</p>
<div class="tip"><b>Consejo:</b> prefiere la <b>composición</b> (un objeto contiene a otro) cuando la relación no es claramente "es un".</div>`,
          code: { lang: "python", src: `class Notificacion:
    def __init__(self, destino):
        self.destino = destino

    def enviar(self, texto):
        return f"[{self.canal()}] a {self.destino}: {texto}"

    def canal(self):
        return "genérico"

class Email(Notificacion):
    def canal(self):
        return "email"

class WhatsApp(Notificacion):
    def __init__(self, destino, plantilla):
        super().__init__(destino)
        self.plantilla = plantilla

    def canal(self):
        return f"whatsapp/{self.plantilla}"

for n in [Email("a@b.co"), WhatsApp("+57300", "pago")]:
    print(n.enviar("Tu pago fue recibido"))` }
        },
        {
          title: "Métodos mágicos (dunder)",
          body: `
<p>Los métodos con doble guion bajo permiten que tus objetos funcionen con la sintaxis de Python:</p>
<ul><li><code>__str__</code> (para humanos) y <code>__repr__</code> (para depurar).</li>
<li><code>__eq__</code>, <code>__lt__</code> para comparar; <code>__add__</code> para <code>+</code>.</li>
<li><code>__len__</code>, <code>__getitem__</code>, <code>__iter__</code> para comportarse como colección.</li></ul>`,
          code: { lang: "python", src: `class Dinero:
    def __init__(self, valor, moneda="COP"):
        self.valor, self.moneda = valor, moneda

    def __add__(self, otro):
        return Dinero(self.valor + otro.valor, self.moneda)

    def __eq__(self, otro):
        return (self.valor, self.moneda) == (otro.valor, otro.moneda)

    def __repr__(self):
        return f"Dinero({self.valor}, {self.moneda!r})"

    def __str__(self):
        return f"\${self.valor:,} {self.moneda}"

total = Dinero(50_000) + Dinero(25_000)
print(total, repr(total), total == Dinero(75_000))` }
        },
        {
          title: "@property y dataclasses",
          body: `
<ul><li><code>@property</code> expone un método como atributo, ideal para valores calculados o validar al asignar.</li>
<li><code>@dataclass</code> genera <code>__init__</code>, <code>__repr__</code> y <code>__eq__</code> automáticamente. Con <code>frozen=True</code> el objeto es inmutable.</li></ul>`,
          code: { lang: "python", src: `from dataclasses import dataclass, field

@dataclass
class Producto:
    nombre: str
    precio: int
    etiquetas: list[str] = field(default_factory=list)

    @property
    def precio_con_iva(self):
        return round(self.precio * 1.19)

p = Producto("Audífonos", 150_000, ["audio"])
print(p)
print(p.precio_con_iva)
print(p == Producto("Audífonos", 150_000, ["audio"]))` }
        }
      ],
      lab: {
        title: "Cuenta bancaria",
        prompt: `<p>Crea la clase <code>Cuenta</code>:</p>
<ul><li><code>Cuenta(titular, saldo=0)</code></li>
<li><code>depositar(monto)</code>: suma; si el monto es ≤ 0 lanza <code>ValueError</code>.</li>
<li><code>retirar(monto)</code>: resta; si no alcanza el saldo lanza <code>ValueError("Fondos insuficientes")</code>.</li>
<li><code>saldo</code> debe ser una <code>@property</code> de solo lectura (guarda el valor en <code>self._saldo</code>).</li></ul>`,
        starter: `class Cuenta:
    def __init__(self, titular, saldo=0):
        self.titular = titular
        self._saldo = saldo

    # 👈 tu código aquí


c = Cuenta("Raúl", 100_000)
c.depositar(50_000)
c.retirar(30_000)
print(c.saldo)
`,
        tests: `c = Cuenta("Ana", 100)
c.depositar(50)
check(c.saldo == 150, "depositar suma al saldo")
c.retirar(30)
check(c.saldo == 120, "retirar resta del saldo")
try:
    c.retirar(1000); ok = False
except ValueError:
    ok = True
check(ok, "retirar más del saldo lanza ValueError")
try:
    c.depositar(0); ok = False
except ValueError:
    ok = True
check(ok, "depositar 0 o negativo lanza ValueError")
try:
    c.saldo = 999; ok = False
except AttributeError:
    ok = True
check(ok, "saldo es de solo lectura (@property)")`,
        hint: "Define <code>@property def saldo(self): return self._saldo</code>. Sin un <code>@saldo.setter</code>, asignar lanza <code>AttributeError</code>.",
        solution: `class Cuenta:
    def __init__(self, titular, saldo=0):
        self.titular = titular
        self._saldo = saldo

    @property
    def saldo(self):
        return self._saldo

    def depositar(self, monto):
        if monto <= 0:
            raise ValueError("El monto debe ser positivo")
        self._saldo += monto

    def retirar(self, monto):
        if monto > self._saldo:
            raise ValueError("Fondos insuficientes")
        self._saldo -= monto


c = Cuenta("Raúl", 100_000)
c.depositar(50_000)
c.retirar(30_000)
print(c.saldo)
`
      }
    },
    {
      id: "p6", num: 6, level: "intermedio", icon: "🛟", colors: ["#ef4444", "#f97316"],
      title: "Errores y archivos",
      short: "try/except, excepciones propias, context managers, pathlib y JSON.",
      widget: "py",
      concepts: [
        {
          title: "try, except, else, finally",
          body: `
<ul><li>Captura <strong>excepciones concretas</strong> (<code>ValueError</code>, <code>KeyError</code>…), nunca un <code>except:</code> vacío.</li>
<li><code>else</code> corre si no hubo error; <code>finally</code> corre siempre (liberar recursos).</li>
<li>Filosofía Python: <strong>EAFP</strong> — "es más fácil pedir perdón que permiso".</li></ul>`,
          code: { lang: "python", src: `def a_numero(texto):
    try:
        valor = float(texto.replace(",", "."))
    except ValueError:
        print(f"'{texto}' no es un número")
        return None
    else:
        return valor
    finally:
        print("validación terminada")

print(a_numero("3,5"))
print(a_numero("tres"))` }
        },
        {
          title: "Lanzar y crear excepciones",
          body: `
<ul><li><code>raise</code> lanza una excepción; crea las tuyas heredando de <code>Exception</code>.</li>
<li><code>raise NuevoError(...) from e</code> conserva la causa original (encadenamiento).</li></ul>`,
          code: { lang: "python", src: `class PagoRechazado(Exception):
    def __init__(self, motivo, codigo):
        super().__init__(f"{motivo} (código {codigo})")
        self.codigo = codigo

def pagar(monto, saldo):
    if monto > saldo:
        raise PagoRechazado("Saldo insuficiente", 51)
    return saldo - monto

try:
    pagar(200, 100)
except PagoRechazado as e:
    print("Error:", e, "| código:", e.codigo)` }
        },
        {
          title: "Context managers (with)",
          body: `
<p><code>with</code> garantiza que un recurso se libere (archivo, conexión, lock) aunque ocurra un error. Puedes crear los tuyos con <code>__enter__</code>/<code>__exit__</code> o con <code>@contextmanager</code>.</p>`,
          code: { lang: "python", src: `from contextlib import contextmanager
import time

@contextmanager
def cronometro(nombre):
    inicio = time.perf_counter()
    try:
        yield
    finally:
        print(f"{nombre}: {(time.perf_counter() - inicio) * 1000:.1f} ms")

with cronometro("suma grande"):
    total = sum(range(1_000_000))
print(total)` }
        },
        {
          title: "Archivos con pathlib y JSON",
          body: `
<ul><li><code>pathlib.Path</code> es la forma moderna de manejar rutas: <code>/</code> para unir, <code>.exists()</code>, <code>.read_text()</code>, <code>.write_text()</code>.</li>
<li><code>json.dumps</code>/<code>json.loads</code> convierten entre dict y texto; <code>ensure_ascii=False</code> conserva tildes.</li></ul>
<div class="tip"><b>Dato:</b> en el navegador estos archivos se guardan en un disco virtual en memoria.</div>`,
          code: { lang: "python", src: `from pathlib import Path
import json

carpeta = Path("datos")
carpeta.mkdir(exist_ok=True)
archivo = carpeta / "config.json"

config = {"tema": "oscuro", "idioma": "español", "alertas": [50, 80, 100]}
archivo.write_text(json.dumps(config, ensure_ascii=False, indent=2), encoding="utf-8")

leido = json.loads(archivo.read_text(encoding="utf-8"))
print(leido["idioma"], leido == config)
print(archivo.suffix, archivo.exists())` }
        }
      ],
      lab: {
        title: "Lector de configuración robusto",
        prompt: `<p>Escribe <code>leer_config(texto)</code> que reciba un JSON como string y:</p>
<ul><li>Devuelva el diccionario si es válido.</li>
<li>Si el JSON es inválido, lance <code>ConfigError</code> (una excepción tuya) con <code>from</code> la excepción original.</li>
<li>Si falta la clave <code>"version"</code>, lance <code>ConfigError("Falta version")</code>.</li></ul>`,
        starter: `import json

class ConfigError(Exception):
    pass


def leer_config(texto):
    pass


print(leer_config('{"version": 2, "debug": true}'))
`,
        tests: `check(leer_config('{"version": 1}') == {"version": 1}, "devuelve el dict si es válido")
try:
    leer_config("{no es json"); ok = False; cause = None
except ConfigError as e:
    ok = True; cause = e.__cause__
check(ok, "JSON inválido lanza ConfigError")
check(isinstance(cause, json.JSONDecodeError), "usa raise ... from para conservar la causa")
try:
    leer_config('{"debug": true}'); ok = False
except ConfigError as e:
    ok = "version" in str(e).lower()
check(ok, 'sin "version" lanza ConfigError("Falta version")')`,
        hint: "Envuelve <code>json.loads</code> en <code>try/except json.JSONDecodeError as e</code> y usa <code>raise ConfigError(\"JSON inválido\") from e</code>.",
        solution: `import json

class ConfigError(Exception):
    pass


def leer_config(texto):
    try:
        datos = json.loads(texto)
    except json.JSONDecodeError as e:
        raise ConfigError("JSON inválido") from e
    if "version" not in datos:
        raise ConfigError("Falta version")
    return datos


print(leer_config('{"version": 2, "debug": true}'))
`
      }
    },
    {
      id: "p7", num: 7, level: "intermedio", icon: "✨", colors: ["#14b8a6", "#22d3ee"],
      title: "Python idiomático",
      short: "Comprehensions, generadores, iteradores, itertools y decoradores.",
      widget: "py",
      concepts: [
        {
          title: "Comprehensions",
          body: `
<p>Forma concisa de crear listas, diccionarios y sets a partir de otro iterable, con filtro opcional.</p>
<ul><li><code>[expr for x in it if cond]</code>, <code>{k: v for ...}</code>, <code>{x for ...}</code>.</li>
<li>Si deja de ser legible (varios niveles), usa un for normal.</li></ul>`,
          code: { lang: "python", src: `numeros = range(1, 11)
cuadrados_pares = [n ** 2 for n in numeros if n % 2 == 0]
print(cuadrados_pares)

precios = {"cafe": 3500, "pan": 1200, "queso": 9800}
con_iva = {k: round(v * 1.19) for k, v in precios.items()}
print(con_iva)

iniciales = {nombre[0] for nombre in ["Ana", "Andrés", "Luis"]}
print(iniciales)` }
        },
        {
          title: "Generadores y yield",
          body: `
<p>Un <strong>generador</strong> produce valores <em>bajo demanda</em> con <code>yield</code>, sin guardar todo en memoria. Ideal para archivos grandes o secuencias infinitas.</p>
<ul><li>Expresión generadora: <code>(x * 2 for x in datos)</code>.</li>
<li>Se consumen una sola vez.</li></ul>`,
          code: { lang: "python", src: `def leer_lotes(datos, tamano):
    for i in range(0, len(datos), tamano):
        yield datos[i:i + tamano]

for lote in leer_lotes(list(range(10)), 4):
    print(lote)

def fibonacci():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

gen = fibonacci()
print([next(gen) for _ in range(10)])
print(sum(x * x for x in range(1_000_000)))  # sin crear la lista` }
        },
        {
          title: "Iteradores e itertools",
          body: `
<p>Todo lo que funciona en un <code>for</code> implementa el protocolo de iteración (<code>__iter__</code> y <code>__next__</code>). El módulo <code>itertools</code> trae bloques muy eficientes:</p>
<ul><li><code>chain</code>, <code>islice</code>, <code>groupby</code>, <code>combinations</code>, <code>product</code>, <code>accumulate</code>.</li></ul>`,
          code: { lang: "python", src: `from itertools import accumulate, groupby, islice, combinations

ventas = [100, 250, 80, 400]
print(list(accumulate(ventas)))          # acumulado

transacciones = [("comida", 20), ("comida", 35), ("transporte", 10)]
for cat, grupo in groupby(transacciones, key=lambda t: t[0]):
    print(cat, sum(m for _, m in grupo))

print(list(combinations(["A", "B", "C"], 2)))
print(list(islice(range(100), 5, 10)))` }
        },
        {
          title: "Decoradores",
          body: `
<p>Un <strong>decorador</strong> es una función que recibe otra función y devuelve una versión mejorada (logging, caché, reintentos, permisos). <code>@functools.wraps</code> conserva el nombre y docstring originales.</p>`,
          code: { lang: "python", src: `import functools, time

def reintentar(veces=3):
    def decorador(func):
        @functools.wraps(func)
        def envoltura(*args, **kwargs):
            for intento in range(1, veces + 1):
                try:
                    return func(*args, **kwargs)
                except ConnectionError as e:
                    print(f"Intento {intento} falló: {e}")
            raise RuntimeError("Se agotaron los reintentos")
        return envoltura
    return decorador

fallos = iter([True, True, False])

@reintentar(veces=3)
def llamar_api():
    if next(fallos):
        raise ConnectionError("timeout")
    return "200 OK"

print(llamar_api(), llamar_api.__name__)` }
        }
      ],
      lab: {
        title: "Decorador y generador",
        prompt: `<ul><li>Crea el decorador <code>contar_llamadas</code> que agregue a la función un atributo <code>llamadas</code> con cuántas veces se ha llamado.</li>
<li>Crea el generador <code>pares(n)</code> que produzca (con <code>yield</code>) los números pares de 0 hasta n (incluido si es par).</li></ul>`,
        starter: `import functools


def contar_llamadas(func):
    pass


def pares(n):
    pass


@contar_llamadas
def saludar(nombre):
    return f"Hola {nombre}"

saludar("Ana"); saludar("Luis")
print(saludar.llamadas, list(pares(10)))
`,
        tests: `import types
@contar_llamadas
def doble(x):
    return x * 2
check(doble(4) == 8, "la función decorada sigue funcionando")
doble(1); doble(2)
check(doble.llamadas == 3, "cuenta las llamadas (3)")
check(doble.__name__ == "doble", "conserva el nombre con functools.wraps")
check(isinstance(pares(4), types.GeneratorType), "pares() es un generador")
check(list(pares(10)) == [0, 2, 4, 6, 8, 10], "pares(10) → 0, 2, …, 10")`,
        hint: "Dentro del decorador: <code>envoltura.llamadas += 1</code> antes de llamar a <code>func</code>, e inicializa <code>envoltura.llamadas = 0</code> antes del <code>return envoltura</code>.",
        solution: `import functools


def contar_llamadas(func):
    @functools.wraps(func)
    def envoltura(*args, **kwargs):
        envoltura.llamadas += 1
        return func(*args, **kwargs)
    envoltura.llamadas = 0
    return envoltura


def pares(n):
    for i in range(0, n + 1, 2):
        yield i


@contar_llamadas
def saludar(nombre):
    return f"Hola {nombre}"

saludar("Ana"); saludar("Luis")
print(saludar.llamadas, list(pares(10)))
`
      }
    },
    {
      id: "p8", num: 8, level: "intermedio", icon: "🧪", colors: ["#10b981", "#3776ab"],
      title: "Tipado, módulos y testing",
      short: "Type hints, módulos y paquetes, entornos virtuales y pruebas con pytest.",
      widget: "py",
      concepts: [
        {
          title: "Type hints",
          body: `
<p>Las anotaciones de tipo no cambian la ejecución, pero documentan y permiten que herramientas como <strong>mypy</strong> o el editor detecten errores antes de correr.</p>
<ul><li><code>list[int]</code>, <code>dict[str, float]</code>, <code>int | None</code>, <code>Callable</code>, <code>TypedDict</code>, <code>Literal</code>.</li></ul>`,
          code: { lang: "python", src: `from typing import Literal, TypedDict

Categoria = Literal["comida", "transporte", "ocio"]

class Gasto(TypedDict):
    monto: int
    categoria: Categoria

def total_por(gastos: list[Gasto], categoria: Categoria) -> int:
    return sum(g["monto"] for g in gastos if g["categoria"] == categoria)

gastos: list[Gasto] = [
    {"monto": 20000, "categoria": "comida"},
    {"monto": 8000, "categoria": "transporte"},
    {"monto": 15000, "categoria": "comida"},
]
print(total_por(gastos, "comida"))
print(total_por.__annotations__)` }
        },
        {
          title: "Módulos, paquetes y __name__",
          body: `
<ul><li>Un <strong>módulo</strong> es un archivo <code>.py</code>; un <strong>paquete</strong> es una carpeta de módulos.</li>
<li><code>if __name__ == "__main__":</code> ejecuta código solo cuando corres el archivo directamente, no al importarlo.</li>
<li>Estructura recomendada: <code>src/mi_paquete/</code> + <code>tests/</code> + <code>pyproject.toml</code>.</li></ul>`,
          code: { lang: "text", src: `mi_proyecto/
├── pyproject.toml
├── src/
│   └── finanzas/
│       ├── __init__.py
│       ├── gastos.py        # def total_por(...)
│       └── cli.py           # if __name__ == "__main__": main()
└── tests/
    └── test_gastos.py

# Uso:  from finanzas.gastos import total_por` }
        },
        {
          title: "Entornos virtuales y dependencias",
          body: `
<p>Cada proyecto debe tener su <strong>entorno virtual</strong> para no mezclar versiones de librerías.</p>
<ul><li>Clásico: <code>python -m venv .venv</code> + <code>pip install</code>.</li>
<li>Moderno y muy rápido: <strong>uv</strong> (<code>uv init</code>, <code>uv add</code>, <code>uv run</code>).</li>
<li>Las dependencias se declaran en <code>pyproject.toml</code>.</li></ul>`,
          code: { lang: "bash", run: false, src: `# Opción clásica
python3 -m venv .venv
source .venv/bin/activate
pip install requests pytest

# Opción moderna con uv
uv init finanzas && cd finanzas
uv add requests
uv add --dev pytest ruff mypy
uv run pytest` }
        },
        {
          title: "Testing con pytest",
          body: `
<p><strong>pytest</strong> descubre archivos <code>test_*.py</code> y funciones <code>test_*</code>. Usa <code>assert</code> normal.</p>
<ul><li><code>@pytest.mark.parametrize</code> para probar muchos casos.</li>
<li><code>pytest.raises</code> para verificar excepciones.</li>
<li><strong>Fixtures</strong> para preparar datos reutilizables.</li></ul>`,
          code: { lang: "python", run: false, src: `# tests/test_gastos.py
import pytest
from finanzas.gastos import total_por

@pytest.fixture
def gastos():
    return [{"monto": 100, "categoria": "comida"},
            {"monto": 50, "categoria": "ocio"}]

def test_total_comida(gastos):
    assert total_por(gastos, "comida") == 100

@pytest.mark.parametrize("cat, esperado", [("ocio", 50), ("transporte", 0)])
def test_total_parametrizado(gastos, cat, esperado):
    assert total_por(gastos, cat) == esperado` }
        }
      ],
      lab: {
        title: "Función tipada con sus pruebas",
        prompt: `<p>Implementa <code>normalizar_email(email: str) -&gt; str</code>:</p>
<ul><li>Quita espacios al inicio y final y pasa a minúsculas.</li>
<li>Si no tiene exactamente un <code>@</code> o no hay texto a ambos lados, lanza <code>ValueError</code>.</li></ul>
<p>Luego escribe tus propias pruebas en <code>test_normalizar()</code> usando <code>assert</code>.</p>`,
        starter: `def normalizar_email(email: str) -> str:
    pass


def test_normalizar():
    assert normalizar_email("  Raul@Mail.COM ") == "raul@mail.com"
    # 👈 agrega más asserts


test_normalizar()
print("✔ mis pruebas pasan")
`,
        tests: `check(normalizar_email("  Raul@Mail.COM ") == "raul@mail.com", "limpia y pasa a minúsculas")
for malo in ["sinarroba.com", "a@@b.com", "@dominio.com", "usuario@"]:
    try:
        normalizar_email(malo); ok = False
    except ValueError:
        ok = True
    check(ok, f"'{malo}' lanza ValueError")
check(normalizar_email.__annotations__.get("return") is str, "tiene anotación de retorno -> str")`,
        hint: "Usa <code>partes = email.strip().lower().split(\"@\")</code> y verifica <code>len(partes) == 2 and all(partes)</code>.",
        solution: `def normalizar_email(email: str) -> str:
    limpio = email.strip().lower()
    partes = limpio.split("@")
    if len(partes) != 2 or not all(partes):
        raise ValueError(f"Email inválido: {email!r}")
    return limpio


def test_normalizar():
    assert normalizar_email("  Raul@Mail.COM ") == "raul@mail.com"
    try:
        normalizar_email("sin-arroba")
        assert False, "debió fallar"
    except ValueError:
        pass


test_normalizar()
print("✔ mis pruebas pasan")
`
      }
    },

    /* ======================= EXPERTO ======================= */
    {
      id: "p9", num: 9, level: "experto", icon: "⚡", colors: ["#eab308", "#f97316"],
      title: "Concurrencia y asyncio",
      short: "GIL, hilos, procesos y programación asíncrona con async/await.",
      widget: "py",
      concepts: [
        {
          title: "El GIL y cuándo usar qué",
          body: `
<p>En CPython, el <strong>GIL</strong> (Global Interpreter Lock) permite que solo un hilo ejecute bytecode Python a la vez.</p>
<ul><li><strong>I/O-bound</strong> (red, disco, APIs): hilos o <strong>asyncio</strong> funcionan muy bien, porque se libera el GIL mientras esperas.</li>
<li><strong>CPU-bound</strong> (cálculos pesados): usa <strong>procesos</strong> (<code>multiprocessing</code>) o librerías en C (NumPy).</li>
<li>Python 3.13 introdujo una versión experimental sin GIL (free-threaded).</li></ul>`
        },
        {
          title: "Hilos con ThreadPoolExecutor",
          body: `
<p><code>concurrent.futures</code> ofrece una API simple para ejecutar tareas en un pool de hilos o procesos.</p>
<div class="tip"><b>Nota:</b> el navegador no soporta hilos de Python; corre este ejemplo en tu PC.</div>`,
          code: { lang: "python", run: false, src: `from concurrent.futures import ThreadPoolExecutor
import time, requests

URLS = ["https://api.github.com", "https://httpbin.org/get", "https://pypi.org"]

def descargar(url):
    r = requests.get(url, timeout=10)
    return url, r.status_code

inicio = time.perf_counter()
with ThreadPoolExecutor(max_workers=5) as pool:
    for url, status in pool.map(descargar, URLS):
        print(status, url)
print(f"{time.perf_counter() - inicio:.2f}s")` }
        },
        {
          title: "asyncio: async y await",
          body: `
<p>Con <strong>asyncio</strong> un solo hilo maneja miles de tareas que esperan I/O. Una función <code>async def</code> es una <strong>corrutina</strong>; <code>await</code> cede el control mientras espera.</p>
<ul><li><code>asyncio.gather()</code> ejecuta varias corrutinas de forma concurrente.</li>
<li><code>asyncio.wait_for()</code> agrega timeout; <code>asyncio.Semaphore</code> limita la concurrencia.</li></ul>`,
          code: { lang: "python", src: `import asyncio, time

async def consultar(servicio, segundos):
    await asyncio.sleep(segundos)      # simula una llamada de red
    return f"{servicio} listo en {segundos}s"

async def main():
    inicio = time.perf_counter()
    resultados = await asyncio.gather(
        consultar("saldo", 1.0),
        consultar("movimientos", 1.5),
        consultar("tarjetas", 0.5),
    )
    print(resultados)
    print(f"Total: {time.perf_counter() - inicio:.1f}s (no 3.0s)")

asyncio.run(main())` }
        },
        {
          title: "Procesos para trabajo CPU-bound",
          body: `
<p><code>ProcessPoolExecutor</code> reparte el trabajo en varios procesos, cada uno con su propio intérprete y GIL, aprovechando todos los núcleos.</p>`,
          code: { lang: "python", run: false, src: `from concurrent.futures import ProcessPoolExecutor

def es_primo(n):
    if n < 2:
        return False
    return all(n % d for d in range(2, int(n ** 0.5) + 1))

if __name__ == "__main__":       # obligatorio con procesos
    numeros = range(10_000_000, 10_000_200)
    with ProcessPoolExecutor() as pool:
        primos = [n for n, p in zip(numeros, pool.map(es_primo, numeros, chunksize=20)) if p]
    print(primos)` }
        }
      ],
      lab: {
        title: "Descargas concurrentes con asyncio",
        prompt: `<p>Implementa:</p>
<ul><li><code>async def descargar(nombre, segundos)</code>: espera <code>segundos</code> con <code>asyncio.sleep</code> y devuelve <code>f"{nombre} ok"</code>.</li>
<li><code>async def descargar_todo(tareas)</code>: recibe una lista de tuplas <code>(nombre, segundos)</code> y las ejecuta <strong>en paralelo</strong> con <code>asyncio.gather</code>, devolviendo la lista de resultados en orden.</li></ul>`,
        starter: `import asyncio, time


async def descargar(nombre, segundos):
    pass


async def descargar_todo(tareas):
    pass


async def main():
    inicio = time.perf_counter()
    print(await descargar_todo([("a", 0.3), ("b", 0.3), ("c", 0.3)]))
    print(f"{time.perf_counter() - inicio:.2f}s")

asyncio.run(main())
`,
        tests: `import time as _t
_ini = _t.perf_counter()
_res = await descargar_todo([("x", 0.4), ("y", 0.4), ("z", 0.4)])
_dur = _t.perf_counter() - _ini
check(_res == ["x ok", "y ok", "z ok"], "devuelve los resultados en orden")
check(_dur < 0.8, f"corre en paralelo ({_dur:.2f}s < 0.8s)")
check(asyncio.iscoroutinefunction(descargar), "descargar es async")`,
        hint: "<code>return await asyncio.gather(*(descargar(n, s) for n, s in tareas))</code>",
        solution: `import asyncio, time


async def descargar(nombre, segundos):
    await asyncio.sleep(segundos)
    return f"{nombre} ok"


async def descargar_todo(tareas):
    return list(await asyncio.gather(*(descargar(n, s) for n, s in tareas)))


async def main():
    inicio = time.perf_counter()
    print(await descargar_todo([("a", 0.3), ("b", 0.3), ("c", 0.3)]))
    print(f"{time.perf_counter() - inicio:.2f}s")

asyncio.run(main())
`
      }
    },
    {
      id: "p10", num: 10, level: "experto", icon: "🔬", colors: ["#8b5cf6", "#06b6d4"],
      title: "Python avanzado",
      short: "Protocolos y genéricos, descriptores, __init_subclass__ y metaprogramación.",
      widget: "py",
      concepts: [
        {
          title: "Protocolos y genéricos",
          body: `
<p>Un <code>Protocol</code> define una interfaz por <strong>estructura</strong> (duck typing verificable): cualquier clase con esos métodos cumple, sin heredar.</p>
<p>Los <strong>genéricos</strong> (<code>TypeVar</code> o la sintaxis <code>class Caja[T]</code> de Python 3.12) permiten tipos reutilizables.</p>`,
          code: { lang: "python", src: `from typing import Protocol, runtime_checkable

@runtime_checkable
class Notificador(Protocol):
    def enviar(self, mensaje: str) -> bool: ...

class Slack:
    def enviar(self, mensaje: str) -> bool:
        print("Slack:", mensaje); return True

class Impresora:
    def imprimir(self, texto): ...

def avisar(n: Notificador, msg: str):
    return n.enviar(msg)

avisar(Slack(), "deploy listo")
print(isinstance(Slack(), Notificador), isinstance(Impresora(), Notificador))

class Pila[T]:
    def __init__(self): self._items: list[T] = []
    def push(self, x: T): self._items.append(x)
    def pop(self) -> T: return self._items.pop()

p = Pila[int](); p.push(3); print(p.pop())` }
        },
        {
          title: "Descriptores",
          body: `
<p>Un <strong>descriptor</strong> es un objeto con <code>__get__</code>/<code>__set__</code> que controla el acceso a un atributo de otra clase. Así funcionan <code>@property</code>, los métodos y los campos de los ORMs.</p>
<p><code>__set_name__</code> le dice al descriptor el nombre del atributo donde fue declarado.</p>`,
          code: { lang: "python", src: `class Rango:
    def __init__(self, minimo, maximo):
        self.minimo, self.maximo = minimo, maximo

    def __set_name__(self, owner, name):
        self.privado = "_" + name

    def __get__(self, obj, objtype=None):
        return getattr(obj, self.privado)

    def __set__(self, obj, valor):
        if not self.minimo <= valor <= self.maximo:
            raise ValueError(f"{valor} fuera de [{self.minimo}, {self.maximo}]")
        setattr(obj, self.privado, valor)

class Prestamo:
    tasa = Rango(0, 0.5)
    meses = Rango(1, 120)
    def __init__(self, tasa, meses):
        self.tasa, self.meses = tasa, meses

p = Prestamo(0.24, 36); print(p.tasa, p.meses)
try:
    p.meses = 500
except ValueError as e:
    print("Error:", e)` }
        },
        {
          title: "__init_subclass__ y registros automáticos",
          body: `
<p><code>__init_subclass__</code> se ejecuta cada vez que alguien hereda de tu clase. Es una alternativa simple a las metaclases para registrar plugins, validar subclases o configurar comportamiento.</p>`,
          code: { lang: "python", src: `class Comando:
    registro: dict[str, type] = {}

    def __init_subclass__(cls, nombre: str, **kwargs):
        super().__init_subclass__(**kwargs)
        Comando.registro[nombre] = cls

class Saldo(Comando, nombre="saldo"):
    def ejecutar(self): return "Tu saldo es $1.250.000"

class Ayuda(Comando, nombre="ayuda"):
    def ejecutar(self): return "Comandos: " + ", ".join(Comando.registro)

for nombre in ["saldo", "ayuda"]:
    print(Comando.registro[nombre]().ejecutar())` }
        },
        {
          title: "Metaclases e introspección",
          body: `
<p>Una <strong>metaclase</strong> es "la clase de una clase" (<code>type</code> por defecto): controla cómo se crean las clases. Úsalas solo cuando lo anterior no alcance.</p>
<ul><li>Introspección: <code>getattr</code>, <code>hasattr</code>, <code>vars()</code>, <code>inspect.signature()</code>.</li>
<li>Crear clases dinámicamente: <code>type("Nombre", (Base,), {...})</code>.</li></ul>`,
          code: { lang: "python", src: `import inspect

class SoloMayusculas(type):
    def __new__(mcls, name, bases, ns):
        constantes = [k for k in ns if not k.startswith("_") and not callable(ns[k])]
        malas = [k for k in constantes if not k.isupper()]
        if malas:
            raise TypeError(f"Constantes deben ir en MAYÚSCULAS: {malas}")
        return super().__new__(mcls, name, bases, ns)

class Config(metaclass=SoloMayusculas):
    TIMEOUT = 30
    REGION = "us-east-1"

print(type(Config), Config.TIMEOUT)

def transferir(origen: str, destino: str, monto: int = 0) -> bool: ...
print(inspect.signature(transferir))

Dinamica = type("Dinamica", (), {"saludo": lambda self: "hola"})
print(Dinamica().saludo())` }
        }
      ],
      lab: {
        title: "Descriptor de validación",
        prompt: `<p>Crea el descriptor <code>Positivo</code> que solo permita asignar números (<code>int</code> o <code>float</code>) mayores que 0. Si no, lanza <code>ValueError</code>. Usa <code>__set_name__</code> para guardar el valor en un atributo privado.</p>
<p>La clase <code>Producto</code> ya lo usa en <code>precio</code> y <code>stock</code>.</p>`,
        starter: `class Positivo:
    pass


class Producto:
    precio = Positivo()
    stock = Positivo()

    def __init__(self, nombre, precio, stock):
        self.nombre = nombre
        self.precio = precio
        self.stock = stock


p = Producto("Mouse", 45000, 10)
print(p.precio, p.stock)
`,
        tests: `p = Producto("Mouse", 45000, 10)
check(p.precio == 45000 and p.stock == 10, "guarda y devuelve los valores")
q = Producto("Teclado", 1, 1)
check(p.precio == 45000, "cada instancia tiene su propio valor")
for malo in [0, -5, "100"]:
    try:
        p.precio = malo; ok = False
    except ValueError:
        ok = True
    check(ok, f"precio = {malo!r} lanza ValueError")`,
        hint: "Guarda en <code>self.privado = \"_\" + name</code> dentro de <code>__set_name__</code> y usa <code>getattr</code>/<code>setattr</code> sobre <code>obj</code> (no sobre el descriptor, ¡si no todas las instancias compartirían el valor!).",
        solution: `class Positivo:
    def __set_name__(self, owner, name):
        self.privado = "_" + name

    def __get__(self, obj, objtype=None):
        if obj is None:
            return self
        return getattr(obj, self.privado)

    def __set__(self, obj, valor):
        if not isinstance(valor, (int, float)) or valor <= 0:
            raise ValueError(f"Debe ser un número positivo: {valor!r}")
        setattr(obj, self.privado, valor)


class Producto:
    precio = Positivo()
    stock = Positivo()

    def __init__(self, nombre, precio, stock):
        self.nombre = nombre
        self.precio = precio
        self.stock = stock


p = Producto("Mouse", 45000, 10)
print(p.precio, p.stock)
`
      }
    },
    {
      id: "p11", num: 11, level: "experto", icon: "🚀", colors: ["#f43f5e", "#a855f7"],
      title: "Rendimiento y producción",
      short: "Medir antes de optimizar, estructuras eficientes, caché, __slots__ y calidad de código.",
      widget: "py",
      concepts: [
        {
          title: "Medir: timeit y cProfile",
          body: `
<p>Regla de oro: <strong>mide antes de optimizar</strong>. <code>timeit</code> compara fragmentos pequeños; <code>cProfile</code> muestra en qué funciones se va el tiempo de un programa completo.</p>`,
          code: { lang: "python", src: `import timeit, cProfile, pstats, io

lista = list(range(10_000))
conjunto = set(lista)
print("lista:", timeit.timeit(lambda: 9_999 in lista, number=1000))
print("set:  ", timeit.timeit(lambda: 9_999 in conjunto, number=1000))

def lento():
    return sum(str(i).count("7") for i in range(200_000))

pr = cProfile.Profile(); pr.enable(); lento(); pr.disable()
s = io.StringIO(); pstats.Stats(pr, stream=s).sort_stats("cumulative").print_stats(3)
print(s.getvalue()[:600])` }
        },
        {
          title: "Estructuras de datos correctas",
          body: `
<ul><li>Buscar en <code>list</code> es O(n); en <code>set</code>/<code>dict</code> es O(1).</li>
<li><code>collections.deque</code>: agregar/quitar por ambos extremos en O(1) (colas).</li>
<li><code>Counter</code>, <code>defaultdict</code>, <code>heapq</code> (top-k) y <code>bisect</code> (listas ordenadas).</li>
<li>Concatenar strings en un bucle es lento: usa <code>"".join(partes)</code>.</li></ul>`,
          code: { lang: "python", src: `from collections import Counter, defaultdict, deque
import heapq

logs = ["200", "404", "200", "500", "200", "404"]
print(Counter(logs).most_common(2))

por_cat = defaultdict(list)
for cat, monto in [("comida", 20), ("ocio", 50), ("comida", 15)]:
    por_cat[cat].append(monto)
print(dict(por_cat))

cola = deque(maxlen=3)            # guarda solo los últimos 3
for evento in ["a", "b", "c", "d"]:
    cola.append(evento)
print(cola)

print(heapq.nlargest(2, [40, 10, 90, 70]))` }
        },
        {
          title: "Caché con lru_cache y memoria con __slots__",
          body: `
<ul><li><code>@functools.cache</code> / <code>@lru_cache(maxsize=…)</code> memorizan resultados de funciones puras.</li>
<li><code>__slots__</code> elimina el <code>__dict__</code> de cada instancia: menos memoria cuando tienes millones de objetos.</li></ul>`,
          code: { lang: "python", src: `from functools import lru_cache
import sys, time

@lru_cache(maxsize=None)
def caminos(n):
    """Formas de subir n escalones de 1 o 2 en 2."""
    return 1 if n <= 1 else caminos(n - 1) + caminos(n - 2)

t = time.perf_counter(); print(caminos(300)); print(f"{(time.perf_counter()-t)*1000:.2f} ms", caminos.cache_info())

class PuntoNormal:
    def __init__(self, x, y): self.x, self.y = x, y

class PuntoSlots:
    __slots__ = ("x", "y")
    def __init__(self, x, y): self.x, self.y = x, y

print(sys.getsizeof(PuntoNormal(1, 2).__dict__), "bytes extra por el __dict__")
print(hasattr(PuntoSlots(1, 2), "__dict__"))` }
        },
        {
          title: "Calidad de código para producción",
          body: `
<ul><li><strong>ruff</strong>: linter y formateador ultrarrápido (reemplaza flake8, isort y black).</li>
<li><strong>mypy</strong> o <strong>pyright</strong>: verificación de tipos.</li>
<li><strong>pre-commit</strong>: corre todo antes de cada commit; <strong>CI</strong> con GitHub Actions.</li>
<li><strong>logging</strong> en vez de <code>print</code>, configuración por variables de entorno y dependencias fijadas.</li></ul>`,
          code: { lang: "toml", run: false, src: `# pyproject.toml
[project]
name = "finanzas"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = ["httpx>=0.27"]

[tool.ruff]
line-length = 100
[tool.ruff.lint]
select = ["E", "F", "I", "B", "UP", "SIM"]

[tool.mypy]
strict = true

[tool.pytest.ini_options]
addopts = "-q --strict-markers"` }
        }
      ],
      lab: {
        title: "Optimiza el cálculo",
        prompt: `<p>La función <code>fib(n)</code> es correcta pero tarda una eternidad con <code>n = 80</code>.</p>
<ul><li>Hazla rápida usando <code>functools.lru_cache</code> (o <code>cache</code>).</li>
<li>Además, implementa <code>top_gastos(gastos, k)</code> que devuelva los <code>k</code> montos más grandes de mayor a menor usando <code>heapq</code>.</li></ul>`,
        starter: `import functools, heapq


def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)


def top_gastos(gastos, k):
    pass


print(fib(25), top_gastos([50, 10, 90, 30, 70], 3))
`,
        tests: `import time as _t
_ini = _t.perf_counter()
_v = fib(80)
_dur = _t.perf_counter() - _ini
check(_v == 23416728348467685, "fib(80) es correcto")
check(_dur < 0.5, f"fib(80) es rápido ({_dur * 1000:.1f} ms)")
check(top_gastos([50, 10, 90, 30, 70], 3) == [90, 70, 50], "top_gastos(…, 3) → [90, 70, 50]")
check(top_gastos([5], 3) == [5], "funciona con menos elementos que k")`,
        hint: "Pon <code>@functools.lru_cache(maxsize=None)</code> encima de <code>def fib</code>. Para el top: <code>heapq.nlargest(k, gastos)</code>.",
        solution: `import functools, heapq


@functools.lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)


def top_gastos(gastos, k):
    return heapq.nlargest(k, gastos)


print(fib(25), top_gastos([50, 10, 90, 30, 70], 3))
`
      }
    }
  ]
});
