import { NextResponse } from 'next/server'

interface IReqPayload {
  amount: number
}

export async function POST(req: Request) {
  const NHIL = 2.5
  const GETFund = 2.5
  const covidLevy = 1.0
  const VAT = 15.0
  const totalLevy = NHIL + GETFund + covidLevy

  try {
    const body: IReqPayload = await req.json()

    const { amount } = body
    const totalLevyInclusiveValue = (amount * totalLevy) / 100
    const VATPayable = (amount * VAT) / 100

    const totalTaxInclusiveValue = totalLevyInclusiveValue + VATPayable + amount

    return NextResponse.json(
      {
        message: 'This is successful',
        data: {
          totalTaxInclusiveValue: totalTaxInclusiveValue.toFixed(2),
          totalLevyInclusiveValue: totalLevyInclusiveValue.toFixed(2),
          VATPayable: VATPayable.toFixed(2),
        },
      },
      { status: 200 }
    )
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Internal Server Error',
      },
      { status: 500 }
    )
  }
}
