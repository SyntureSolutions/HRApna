import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import FieldLocationLog from '@/lib/db/models/payroll/FieldLocationLog';
import Employee from '@/lib/db/models/payroll/Employee';
import { withAuth } from '@/lib/auth/withAuth';
import cloudinary from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';

// ─── Helper: Build UTC date range for a calendar day in IST (UTC+5:30) ────────
function getISTDayRange(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const startUTC = new Date(Date.UTC(year, month - 1, day, 0, 0, 0) - 330 * 60 * 1000);
  const endUTC = new Date(Date.UTC(year, month - 1, day + 1, 0, 0, 0) - 330 * 60 * 1000);
  return { startUTC, endUTC };
}

// ─── Helper: Get today's IST date string "YYYY-MM-DD" ─────────────────────────
function todayIST() {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const ist = new Date(now.getTime() + istOffset);
  const y = ist.getUTCFullYear();
  const m = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const d = String(ist.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// ─── Helper: Get human-readable address from OpenStreetMap (100% FREE) ────────
async function reverseGeocode(latitude, longitude) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=16&addressdetails=1`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'HRMS-FieldTracking/1.0' }
    });
    if (!response.ok) return { locationName: 'Unknown Location', fullAddress: '' };
    const data = await response.json();

    const address = data.address || {};
    const parts = [
      address.suburb || address.neighbourhood || address.village || address.hamlet,
      address.city || address.town || address.county,
      address.state,
    ].filter(Boolean);

    const locationName = parts.slice(0, 2).join(', ') || data.display_name?.split(',')[0] || 'Unknown';
    const fullAddress = data.display_name || '';
    return { locationName, fullAddress };
  } catch (err) {
    console.error('Reverse geocoding failed:', err.message);
    return { locationName: 'Location Recorded', fullAddress: '' };
  }
}

// ─── POST /api/field-tracking/log ─────────────────────────────────────────────
async function logFieldLocation(req) {
  try {
    await dbConnect();
    const body = await req.json();
    const session = req.session;

    const {
      latitude,
      longitude,
      accuracy,
      activityType,
      note,
      batteryLevel,
      clientName,
      contactPerson,
      discussionNotes,
      photo
    } = body;

    if (!latitude || !longitude) {
      return NextResponse.json({ error: 'GPS coordinates are required.' }, { status: 400 });
    }

    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return NextResponse.json({ error: 'Invalid GPS coordinates.' }, { status: 400 });
    }

    // Find the employee record
    const employee = await Employee.findById(session.id).select('_id personalDetails jobDetails');
    if (!employee) {
      return NextResponse.json({ error: 'Employee not found.' }, { status: 404 });
    }

    // Get human-readable address (free OpenStreetMap)
    const { locationName, fullAddress } = await reverseGeocode(latitude, longitude);

    // Google Maps link
    const googleMapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;

    // Upload photo to Cloudinary if provided
    let photoUrl = '';
    if (photo && typeof photo === 'string') {
      if (photo.startsWith('http://') || photo.startsWith('https://')) {
        photoUrl = photo;
      } else if (photo.startsWith('data:image/')) {
        try {
          const uploadRes = await cloudinary.uploader.upload(photo, {
            folder: 'hrms/field-proofs',
            resource_type: 'image',
            transformation: [
              { width: 1200, height: 1200, crop: 'limit', quality: 'auto:good' }
            ]
          });
          photoUrl = uploadRes.secure_url;
        } catch (uploadErr) {
          console.warn('Cloudinary upload warning:', uploadErr.message);
          // If Cloudinary fails, keep base64 fallback if reasonable size (<1MB)
          if (photo.length < 1500000) {
            photoUrl = photo;
          }
        }
      }
    }

    // IST-aware date range
    const istDateStr = todayIST();
    const { startUTC: dutyDate } = getISTDayRange(istDateStr);

    const log = await FieldLocationLog.create({
      employee: employee._id,
      organizationId: employee.jobDetails?.organizationId || null,
      latitude,
      longitude,
      accuracy: accuracy || null,
      locationName,
      fullAddress,
      googleMapsUrl,
      activityType: activityType || 'checkin',
      clientName: clientName?.trim() || '',
      contactPerson: contactPerson?.trim() || '',
      discussionNotes: discussionNotes?.trim() || '',
      photoUrl: photoUrl || '',
      note: note || '',
      batteryLevel: batteryLevel || null,
      recordedAt: new Date(),
      dutyDate
    });

    return NextResponse.json({
      success: true,
      message: `Location recorded: ${locationName}`,
      log: {
        id: log._id,
        locationName,
        fullAddress,
        googleMapsUrl,
        recordedAt: log.recordedAt,
        activityType: log.activityType,
        clientName: log.clientName,
        contactPerson: log.contactPerson,
        discussionNotes: log.discussionNotes,
        photoUrl: log.photoUrl
      }
    }, { status: 201 });

  } catch (error) {
    console.error('POST /api/field-tracking/log error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ─── GET /api/field-tracking/log ──────────────────────────────────────────────
// Employee fetches their own logs for today and recent client names
async function getMyFieldLogs(req) {
  try {
    await dbConnect();
    const session = req.session;
    const { searchParams } = new URL(req.url);
    const dateStr = searchParams.get('date') || todayIST();

    const employee = await Employee.findById(session.id).select('_id');
    if (!employee) {
      return NextResponse.json({ error: 'Employee not found.' }, { status: 404 });
    }

    const { startUTC, endUTC } = getISTDayRange(dateStr);

    const logs = await FieldLocationLog.find({
      employee: employee._id,
      recordedAt: { $gte: startUTC, $lt: endUTC }
    }).sort({ recordedAt: 1 });

    // Also get recent distinct client names this employee visited (for quick dropdown selection)
    const recentClients = await FieldLocationLog.distinct('clientName', {
      employee: employee._id,
      clientName: { $nin: ['', null] }
    });

    return NextResponse.json({
      success: true,
      logs,
      totalPings: logs.length,
      recentClients: recentClients.slice(-15).reverse()
    });
  } catch (error) {
    console.error('GET /api/field-tracking/log error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export const POST = withAuth(logFieldLocation, { roles: ['employee', 'supervisor', 'hr', 'admin'] });
export const GET = withAuth(getMyFieldLogs, { roles: ['employee', 'supervisor', 'hr', 'admin'] });
