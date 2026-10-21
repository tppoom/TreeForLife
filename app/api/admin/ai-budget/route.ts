import { NextRequest, NextResponse } from "next/server";
import { getAiBudgetStatus, updateAiBudgetSettings } from "@/lib/ai/budget";

export async function GET() {
  try {
    const status = await getAiBudgetStatus();
    return NextResponse.json({ success: true, data: status });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load AI budget" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    await updateAiBudgetSettings({
      monthlyBudgetThb: body.monthlyBudgetThb !== undefined ? Number(body.monthlyBudgetThb) : undefined,
      isKillSwitchActive: body.isKillSwitchActive !== undefined ? Boolean(body.isKillSwitchActive) : undefined,
      alertThresholdPercent: body.alertThresholdPercent !== undefined ? Number(body.alertThresholdPercent) : undefined,
    });
    const status = await getAiBudgetStatus();
    return NextResponse.json({ success: true, data: status });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update AI budget" },
      { status: 400 }
    );
  }
}
