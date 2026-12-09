import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Clock, Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import BrandLogo from "@/components/BrandLogo";
import HourEntryDialog from "@/components/hours/HourEntryDialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useToast } from "@/hooks/use-toast";
import { type HourEntry, useDeleteHourEntry, useHourBilling, useHourEntries } from "@/hooks/useHourEntries";
import { computeHourBilling, formatDate, formatHours, formatWeekday, hoursErrorMessage, isHourEntryLocked, sumHours } from "@/lib/hours";

type BillingFilter = "todas" | "no-cobradas" | "cobradas";

/** HOURS-001 — "Ver Horas": entradas del proyecto y su estado de cobro. */
export default function ProjectHours() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const [authed, setAuthed] = useState(false);
  const [dialog, setDialog] = useState<{ open: boolean; entry: HourEntry | null }>({ open: false, entry: null });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) navigate("/auth");
      else setAuthed(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) navigate("/auth");
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  const projectQuery = useQuery({
    queryKey: ["project-name", projectId],
    enabled: authed && !!projectId,
    queryFn: async () => {
      const { data, error } = await supabase.from("projects").select("id, name").eq("id", projectId).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const entriesQuery = useHourEntries(projectId, authed);
  const billingQuery = useHourBilling(projectId, authed);
  const remove = useDeleteHourEntry(projectId ?? "");

  const requestedFilter = searchParams.get("estado");
  const filter: BillingFilter = requestedFilter === "no-cobradas" || requestedFilter === "cobradas" ? requestedFilter : "todas";
  const allEntries = entriesQuery.data ?? [];
  const billing = computeHourBilling(allEntries, billingQuery.data ?? []);
  const billingByEntryId = new Map(allEntries.map((entry, index) => [entry.id, billing.entries[index]]));
  const entries = allEntries.filter((entry) => {
    const status = billingByEntryId.get(entry.id)?.status;
    if (filter === "cobradas") return status === "cobrada";
    if (filter === "no-cobradas") return status === "no_cobrada" || status === "parcial";
    return true;
  });
  const total = sumHours(entries.map((e) => e.hours));
  const projectName = projectQuery.data?.name ?? "";

  const changeFilter = (value: string) => {
    if (value !== "todas" && value !== "no-cobradas" && value !== "cobradas") return;
    const next = new URLSearchParams(searchParams);
    if (value === "todas") next.delete("estado");
    else next.set("estado", value);
    setSearchParams(next, { replace: true });
  };

  const handleDelete = async (entry: HourEntry) => {
    if (isHourEntryLocked(billingByEntryId.get(entry.id))) {
      toast({ title: "Entrada bloqueada", description: "Este día ya está facturado y no se puede borrar." });
      return;
    }
    try {
      await remove.mutateAsync(entry.id);
      toast({ title: "Entrada borrada", description: `${formatHours(entry.hours)} h · ${formatDate(entry.work_date)}` });
    } catch (err) {
      if (import.meta.env.DEV) console.error("Hour entry delete error:", err);
      toast({ title: "Error", description: hoursErrorMessage(err as { code?: string; message?: string }), variant: "destructive" });
    }
  };

  const loading = !authed || projectQuery.isPending || entriesQuery.isPending || billingQuery.isPending;

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <header className="border-b bg-card shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(`/project/${projectId}`)} aria-label="Volver al proyecto">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <BrandLogo className="h-8 w-auto" />
          <div className="min-w-0">
            <h1 className="text-xl font-bold">Horas</h1>
            <p className="text-sm text-muted-foreground truncate">{projectName || " "}</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {loading ? (
          <p className="text-center text-muted-foreground py-12">Cargando...</p>
        ) : projectQuery.isError || entriesQuery.isError || billingQuery.isError ? (
          <p className="text-center text-destructive py-12">No se pudieron cargar las horas. Verifica tu conexión.</p>
        ) : !projectQuery.data ? (
          <div className="text-center py-12 space-y-4">
            <p className="text-muted-foreground">Proyecto no encontrado o eliminado.</p>
            <Button onClick={() => navigate("/")}>Volver al inicio</Button>
          </div>
        ) : (
          <>
            {/* Resumen: el total grande sigue el filtro; el desglose siempre cubre todo el proyecto. */}
            <Card className="border-0 shadow-md">
              <CardContent className="py-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Clock className="h-6 w-6 text-muted-foreground" />
                  <div>
                    <p className="text-3xl font-bold tabular-nums">{formatHours(total)} h</p>
                    <p className="text-sm text-muted-foreground">
                      Total · {entries.length} {entries.length === 1 ? "entrada" : "entradas"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Cobradas: {formatHours(billing.totals.cobradas)} h · No cobradas: {formatHours(billing.totals.noCobradas)} h
                    </p>
                  </div>
                </div>
                <Button onClick={() => setDialog({ open: true, entry: null })}>
                  <Plus className="h-4 w-4 mr-2" />
                  Entrar Horas
                </Button>
              </CardContent>
            </Card>

            {/* Listado */}
            {allEntries.length === 0 ? (
              <p className="text-center text-muted-foreground py-12">Aún no hay horas registradas en este proyecto.</p>
            ) : (
              <Card className="border-0 shadow-md">
                <CardContent className="p-0">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b p-4">
                    <span className="text-sm font-medium">Estado de cobro</span>
                    <ToggleGroup
                      type="single"
                      value={filter}
                      onValueChange={changeFilter}
                      variant="outline"
                      size="sm"
                      className="w-full sm:w-auto"
                      aria-label="Filtrar por estado de cobro"
                    >
                      <ToggleGroupItem value="todas" className="flex-1 sm:flex-none">Todas</ToggleGroupItem>
                      <ToggleGroupItem value="no-cobradas" className="flex-1 sm:flex-none">No cobradas</ToggleGroupItem>
                      <ToggleGroupItem value="cobradas" className="flex-1 sm:flex-none">Cobradas</ToggleGroupItem>
                    </ToggleGroup>
                  </div>

                  {entries.length === 0 ? (
                    <p className="text-center text-muted-foreground py-12">No hay entradas para este filtro.</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Fecha</TableHead>
                          <TableHead>Día</TableHead>
                          <TableHead className="text-right">Horas</TableHead>
                          <TableHead className="hidden md:table-cell">Changelog(s)</TableHead>
                          <TableHead className="hidden sm:table-cell">Nota</TableHead>
                          <TableHead className="w-[96px]"><span className="sr-only">Acciones</span></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {entries.map((e) => {
                          const entryBilling = billingByEntryId.get(e.id);
                          if (!entryBilling) return null;
                          const isBilled = entryBilling.status === "cobrada";
                          const isPartial = entryBilling.status === "parcial";
                          const isLocked = isHourEntryLocked(entryBilling);
                          const struck = isBilled ? "line-through text-muted-foreground" : "";
                          const invoiceList = entryBilling.invoiceNumbers.join(", ");
                          const lockTitle = `Bloqueada: este día ya está en ${entryBilling.invoiceNumbers.length === 1 ? "la factura" : "las facturas"} ${invoiceList}`;
                          return (
                            <TableRow key={e.id}>
                              <TableCell className={`whitespace-nowrap text-sm align-top ${struck}`}>
                                {formatDate(e.work_date)}
                                {e.notes && (
                                  <span className="block sm:hidden mt-1 text-xs text-muted-foreground whitespace-normal">
                                    {e.notes}
                                  </span>
                                )}
                              </TableCell>
                              <TableCell className={`text-sm capitalize align-top ${struck}`}>{formatWeekday(e.work_date)}</TableCell>
                              <TableCell className="text-right font-medium tabular-nums align-top">
                                <div className="flex flex-wrap items-center justify-end gap-2">
                                  <span className={struck}>{formatHours(e.hours)}</span>
                                  {isBilled && entryBilling.invoiceNumbers.length > 0 && (
                                    <Badge
                                      variant="outline"
                                      className="whitespace-nowrap"
                                      title={entryBilling.invoiceNumbers.length === 1
                                        ? `Cobrada en la factura ${invoiceList}`
                                        : `Cobrada en las facturas ${invoiceList}`}
                                    >
                                      {invoiceList}
                                    </Badge>
                                  )}
                                  {isPartial && (
                                    <Badge variant="outline" className="whitespace-nowrap">
                                      Parcial: {formatHours(entryBilling.billedHours)} h{invoiceList ? ` en ${invoiceList}` : ""}
                                    </Badge>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className={`hidden md:table-cell align-top ${struck}`}>
                                {e.changelog_refs.length ? (
                                  <ul className="text-sm font-mono space-y-0.5">
                                    {e.changelog_refs.map((r) => <li key={r} className="break-all">{r}</li>)}
                                  </ul>
                                ) : (
                                  <span className="text-sm text-muted-foreground">—</span>
                                )}
                              </TableCell>
                              <TableCell className={`hidden sm:table-cell max-w-md align-top ${struck}`}>
                                <span className="text-sm text-muted-foreground whitespace-pre-wrap">{e.notes || "—"}</span>
                              </TableCell>
                              <TableCell className="align-top">
                                <div className="flex items-center gap-1">
                                  <span className="inline-flex" title={isLocked ? lockTitle : undefined}>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => setDialog({ open: true, entry: e })}
                                      aria-label="Editar entrada"
                                      title="Editar"
                                      disabled={isLocked}
                                    >
                                      <Pencil className="h-4 w-4" />
                                    </Button>
                                  </span>
                                  <span className="inline-flex" title={isLocked ? lockTitle : undefined}>
                                    <AlertDialog>
                                      <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="icon" aria-label="Borrar entrada" title="Borrar" disabled={isLocked}>
                                          <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                      </AlertDialogTrigger>
                                      <AlertDialogContent>
                                        <AlertDialogHeader>
                                          <AlertDialogTitle>¿Borrar esta entrada?</AlertDialogTitle>
                                          <AlertDialogDescription>
                                            Se borrarán {formatHours(e.hours)} h del {formatWeekday(e.work_date)}{" "}
                                            {formatDate(e.work_date)}. Esta acción no se puede deshacer.
                                            {!isBilled && !isPartial ? null : (
                                              <>
                                                {" "}
                                                Este día ya está en {entryBilling.invoiceNumbers.length === 1 ? "la factura" : "las facturas"}{" "}
                                                {invoiceList}; borrarlo aquí no cambia {entryBilling.invoiceNumbers.length === 1 ? "la factura" : "las facturas"}.
                                              </>
                                            )}
                                          </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                          <AlertDialogAction
                                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                            onClick={() => handleDelete(e)}
                                          >
                                            Borrar
                                          </AlertDialogAction>
                                        </AlertDialogFooter>
                                      </AlertDialogContent>
                                    </AlertDialog>
                                  </span>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                      <TableFooter>
                        <TableRow>
                          <TableCell colSpan={2} className="font-semibold">Total</TableCell>
                          <TableCell className="text-right font-bold tabular-nums">{formatHours(total)}</TableCell>
                          <TableCell className="hidden md:table-cell" />
                          <TableCell className="hidden sm:table-cell" />
                          <TableCell />
                        </TableRow>
                      </TableFooter>
                    </Table>
                  )}
                </CardContent>
              </Card>
            )}
          </>
        )}
      </main>

      {projectId && (
        <HourEntryDialog
          open={dialog.open}
          onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
          projectId={projectId}
          projectName={projectName}
          entry={dialog.entry}
        />
      )}
    </div>
  );
}
