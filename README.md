# Dashboard de Cobranza (Resend)

Demo en Next.js que muestra facturas pendientes y manda recordatorios de pago por correo con [Resend](https://resend.com).

## Uso

```bash
npm install
cp .env.local.example .env.local   # y llena las variables
npm run dev                        # http://localhost:3000
```

| Variable | Para qué |
|---|---|
| `RESEND_API_KEY` | Tu API key. Sin ella, los envíos se **simulan** (quedan en el historial). |
| `RESEND_FROM` | Remitente. Para pruebas: `Cobranza <onboarding@resend.dev>`. |
| `TEST_EMAIL_OVERRIDE` | Redirige todos los correos a este email. Con `onboarding@resend.dev` Resend solo entrega al email de tu cuenta, así que pon el tuyo aquí. |

## Funciones
- KPIs: por cobrar, vencido, tasa de cobro, recordatorios enviados
- Gráfica de antigüedad de saldos (por vencer, 1–30, 31–60, 60+ días)
- Plantillas según atraso: recordatorio, amable, segundo aviso, aviso final, con vista previa
- Envío individual, a seleccionados o a todos los vencidos, con historial (enviado / simulado / fallido)
- Marcar factura como pagada; botón para restablecer los datos de prueba

Los datos son de prueba y viven en memoria (`lib/data.ts`); se reinician al reiniciar el servidor.

## Despliegue con Docker / Easypanel

```bash
docker build -t cobranza .
docker run -p 3000:3000 -e RESEND_API_KEY=re_xxx -e TEST_EMAIL_OVERRIDE=tu@email.com cobranza
```

En **Easypanel**: crea un servicio *App* → Source: GitHub (este repo, rama `main`) → Build: **Dockerfile** → en *Environment* agrega `RESEND_API_KEY`, `RESEND_FROM` y `TEST_EMAIL_OVERRIDE` → en *Domains* apunta al puerto **3000**.

> Usa una sola réplica: los datos de prueba viven en memoria del contenedor.
