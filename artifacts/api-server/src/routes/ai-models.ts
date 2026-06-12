import { Router } from "express";
import { db, aiModels } from "@workspace/db";
import { ilike, eq, or } from "drizzle-orm";
import { ListAiModelsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/ai-models", async (req, res) => {
  const parsed = ListAiModelsQueryParams.safeParse(req.query);
  const { category, search } = parsed.success ? parsed.data : {};

  const conditions = [];
  if (category) conditions.push(eq(aiModels.category, category));
  if (search) {
    conditions.push(
      or(
        ilike(aiModels.name, `%${search}%`),
        ilike(aiModels.company, `%${search}%`),
        ilike(aiModels.description, `%${search}%`)
      )
    );
  }

  const rows = conditions.length
    ? await db.select().from(aiModels).where(conditions.length === 1 ? conditions[0] : conditions.reduce((a, b) => or(a, b)!))
    : await db.select().from(aiModels);

  res.json(rows);
});

router.get("/ai-models/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

  const [model] = await db.select().from(aiModels).where(eq(aiModels.id, id));
  if (!model) return res.status(404).json({ error: "Not found" });
  res.json(model);
});

router.get("/ai-stats", async (req, res) => {
  const all = await db.select().from(aiModels);
  const companies = new Set(all.map((m) => m.company));
  const categories = new Set(all.map((m) => m.category));
  res.json({
    totalModels: all.length,
    totalCompanies: companies.size,
    totalCategories: categories.size,
    openSourceCount: all.filter((m) => m.isOpenSource).length,
    freeCount: all.filter((m) => m.isFree).length,
  });
});

export default router;
