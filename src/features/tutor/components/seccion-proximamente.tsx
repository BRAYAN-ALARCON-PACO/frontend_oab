import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function SeccionProximamente({ titulo }: { titulo: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{titulo}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">Próximamente</p>
      </CardContent>
    </Card>
  );
}