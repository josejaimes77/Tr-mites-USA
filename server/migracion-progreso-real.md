# Migración de los datos reales de la app original

Verificado en la inspección del 2026-12-16: la base de datos de la app en
Muse tiene **una sola fila real** de progreso y nada más:

- `tramite_progress`: 1 fila — slug `trump-accounts`, status `preparando`,
  checklist `{"datos-nino": false}`, sin fecha meta, notas vacías.
- `cases`: 0 filas.
- `tip_feedback`: 0 filas.

Como la fila pertenece a la instancia compartida del artefacto (sin
identificador de aparato), **no se siembra automáticamente** en el servidor
nuevo: se deja registrada aquí por si Joseph la reconoce como suya y quiere
importarla a su teléfono. Para importarla, con el servidor corriendo y
conociendo el `X-Device-Id` de su app:

```sql
INSERT INTO tramite_progress (device_id, slug, checklist, status, target_date, notes)
VALUES ('<device-id-de-joseph>', 'trump-accounts', '{"datos-nino": false}', 'preparando', NULL, '');
```

NO sembrar casos ni calificaciones de ejemplo: en la app original no hay
ninguno y la reconstrucción tampoco debe inventarlos.
