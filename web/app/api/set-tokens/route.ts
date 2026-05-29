import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  const {
    access_token,
    refresh_token,
    access_expiry_time,
    refresh_expiry_time,
  } = await request.json()

  const cookieStore = cookies()
  cookieStore.set('access_token', access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    expires: new Date(access_expiry_time),
    path: '/',
  })
  cookieStore.set('refresh_token', refresh_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    expires: new Date(refresh_expiry_time),
    path: '/',
  })

  return NextResponse.json({ success: true })
}
