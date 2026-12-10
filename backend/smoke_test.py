import urllib.request
import urllib.error
import urllib.parse
import json
import time
import subprocess
import os
import sys
import socket

os.environ['NO_PROXY'] = 'localhost,127.0.0.1'

with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
    s.bind(('127.0.0.1', 0))
    test_port = s.getsockname()[1]

env = os.environ.copy()
env['PORT'] = str(test_port)

proc = subprocess.Popen(
    ['node', 'server.js'],
    cwd=r'C:\Users\neele\.gemini\antigravity\scratch\smart-shaadi-mern\backend',
    env=env,
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE
)

base_url = f'http://localhost:{test_port}'
results = {}

# Wait for backend health readiness
for _ in range(25):
    try:
        with urllib.request.urlopen(base_url + '/api/health', timeout=2) as r:
            if r.status == 200:
                break
    except Exception:
        time.sleep(0.3)

def test_api(name, path, method='GET', data=None, headers=None, assert_fn=None):
    try:
        url = base_url + path
        h = {'Content-Type': 'application/json'}
        if headers:
            h.update(headers)
        body = json.dumps(data).encode() if data is not None else None
        req = urllib.request.Request(url, data=body, headers=h, method=method)
        with urllib.request.urlopen(req, timeout=5) as res:
            res_data = json.loads(res.read().decode())
            if assert_fn and not assert_fn(res_data):
                results[name] = ('FAIL', f'Assertion failed on HTTP {res.status}', res_data)
                return None
            results[name] = ('PASS', res.status, res_data)
            return res_data
    except Exception as e:
        results[name] = ('FAIL', str(e), None)
        return None

def expect_error(name, path, expected_status, method='GET', data=None, headers=None):
    try:
        url = base_url + path
        h = {'Content-Type': 'application/json'}
        if headers:
            h.update(headers)
        body = json.dumps(data).encode() if data is not None else None
        req = urllib.request.Request(url, data=body, headers=h, method=method)
        with urllib.request.urlopen(req, timeout=5) as res:
            results[name] = ('FAIL', f'Expected HTTP {expected_status}, got {res.status}', None)
    except urllib.error.HTTPError as e:
        if e.code == expected_status:
            results[name] = ('PASS', e.code, None)
        else:
            results[name] = ('FAIL', f'Expected HTTP {expected_status}, got {e.code}', None)
    except Exception as e:
        results[name] = ('FAIL', str(e), None)

try:
    # 1. Health
    test_api('Health Check', '/api/health', assert_fn=lambda d: d.get('app') == 'SmartShaadi.com MERN Backend')

    # 2. Negative Security Assertions (Unauthenticated 401 & Unauthorized Role 403)
    expect_error('Security - Guests Unauthenticated (401)', '/api/guests', 401)
    expect_error('Security - Wedding Unauthenticated (401)', '/api/wedding', 401)
    expect_error('Security - Bookings Unauthenticated (401)', '/api/bookings', 401)
    expect_error('Security - Governance Unauthenticated (401)', '/api/admin/governance', 401)

    # 3. Auth - Couple, Vendor, Admin Logins
    couple_login = test_api('Auth Couple Login', '/api/auth/login', 'POST', {'email': 'couple@smartshaadi.com', 'password': 'couple123'})
    couple_token = couple_login.get('token') if couple_login else None
    couple_auth = {'Authorization': f'Bearer {couple_token}'} if couple_token else {}

    test_api('Auth Me (Verify Couple Token)', '/api/auth/me', 'GET', headers=couple_auth)

    vendor_login = test_api('Auth Vendor Login', '/api/auth/login', 'POST', {'email': 'wedmoire@smartshaadi.com', 'password': 'vendor123'})
    vendor_token = vendor_login.get('token') if vendor_login else None
    vendor_auth = {'Authorization': f'Bearer {vendor_token}'} if vendor_token else {}

    admin_login = test_api('Auth Admin Login', '/api/auth/login', 'POST', {'email': 'admin@smartshaadi.com', 'password': 'admin123'})
    admin_token = admin_login.get('token') if admin_login else None
    admin_auth = {'Authorization': f'Bearer {admin_token}'} if admin_token else {}

    # Cross-Role Security Assertions (403)
    expect_error('Security - Couple Blocked From Admin Governance (403)', '/api/admin/governance', 403, headers=couple_auth)
    expect_error('Security - Couple Blocked From Leads Inbox (403)', '/api/leads', 403, headers=couple_auth)
    expect_error('Security - Couple Blocked From Vendor Approval (403)', '/api/vendors/v1/approval', 403, 'PATCH', {'approved': True}, headers=couple_auth)
    expect_error('Security - Vendor Blocked From Guests Roster (403)', '/api/guests', 403, headers=vendor_auth)
    expect_error('Security - Vendor Blocked From Escrow Release (403)', '/api/admin/escrow/escrow-102/release', 403, 'POST', headers=vendor_auth)

    # 4. Vendors List, All 18 Cities & All 12 Categories Coverage
    test_api('Vendors - All List (60+ Pan-India)', '/api/vendors', assert_fn=lambda d: len(d) >= 50)
    test_api('Vendors - Filter by Faith (Muslim)', '/api/vendors?faith=Muslim')
    test_api('Vendors - Filter by Faith (Sikh)', '/api/vendors?faith=Sikh')
    test_api('Vendors - Filter by Faith (Christian)', '/api/vendors?faith=Christian')
    test_api('Vendors - Filter by Faith (Jain)', '/api/vendors?faith=Jain')

    for city in ['Delhi NCR', 'Mumbai', 'Bangalore', 'Jaipur', 'Udaipur', 'Goa', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Lucknow', 'Chandigarh', 'Ahmedabad', 'Jodhpur', 'Jim Corbett', 'Varanasi', 'Mussoorie', 'Agra']:
        test_api(f'City Coverage - {city}', '/api/vendors?city=' + urllib.parse.quote(city), assert_fn=lambda d: len(d) >= 1)

    for cat in ['Venue', 'Photographer', 'Makeup Artist', 'Decorator', 'Caterer', 'Mehndi Artist', 'Bridal Wear', 'Groom Wear', 'Jewellery', 'DJ / Music', 'Pandit / Officiant', 'Invitations', 'Bridal Makeup', 'Catering Services']:
        test_api(f'Category Coverage - {cat}', '/api/vendors?category=' + urllib.parse.quote(cat), assert_fn=lambda d: len(d) >= 1)

    for vtype in ['Heritage Palaces', '4 Star', 'Banquet Halls', 'Lawns', 'Destination Resorts']:
        test_api(f'Venue Type Filter - {vtype}', '/api/vendors?category=Venue&venueType=' + urllib.parse.quote(vtype), assert_fn=lambda d: len(d) >= 1)

    test_api('Vendors - Admin Approval Toggle', '/api/vendors/v1/approval', 'PATCH', {'approved': True}, headers=admin_auth)

    # 5. Wedding Planner (PATCH budget + expenses + /toggle)
    test_api('Wedding - Get Profile', '/api/wedding', 'GET', headers=couple_auth)
    test_api('Wedding - PATCH Update Budget & Expenses', '/api/wedding', 'PATCH', {'budget': 2800000, 'expenses': [{'id': 'exp-qa', 'name': 'QA Floral Stage', 'category': 'Production & Decor', 'amount': 450000, 'vendor': 'Altair Decor', 'status': 'verified', 'savingPct': 10}]}, headers=couple_auth, assert_fn=lambda d: d.get('budget') == 2800000 and len(d.get('expenses', [])) == 1)
    task = test_api('Wedding - Add Task', '/api/wedding/tasks', 'POST', {'text': 'Test Haldi booking', 'category': 'Ritual'}, headers=couple_auth)
    if task and 'id' in task:
        tid = task['id']
        test_api('Wedding - Toggle Task Endpoint', f'/api/wedding/tasks/{tid}/toggle', 'PATCH', {}, headers=couple_auth, assert_fn=lambda d: d.get('done') is True)
        test_api('Wedding - Delete Task', f'/api/wedding/tasks/{tid}', 'DELETE', headers=couple_auth)

    sched = test_api('Wedding - Add Schedule Event', '/api/wedding/schedule', 'POST', {'event': 'Haldi Ceremony', 'date': '2026-11-26', 'time': '10:00 AM', 'location': 'Courtyard Lawn'}, headers=couple_auth)
    if sched and 'id' in sched:
        sid = sched['id']
        test_api('Wedding - Delete Schedule Event', f'/api/wedding/schedule/{sid}', 'DELETE', headers=couple_auth)

    # 6. Guests List, Authenticated CRUD & Public RSVP
    rsvp_guest = test_api('Guests - Public Website RSVP (No Auth)', '/api/guests/rsvp', 'POST', {'name': 'Aarav Public RSVP', 'side': 'Mutual / Friends', 'mealPreference': 'Jain Veg', 'attendeesCount': 3}, assert_fn=lambda d: d.get('rsvpStatus') == 'Confirmed' and d.get('attendeesCount') == 3)
    test_api('Guests - Get Protected List', '/api/guests', headers=couple_auth, assert_fn=lambda d: len(d.get('guests', [])) >= 9)
    guest = test_api('Guests - Add Guest (Authenticated)', '/api/guests', 'POST', {'name': 'Shahid & Yasmin', 'group': 'Groom Side', 'diet': 'Halal Non-Vegetarian', 'plusOnes': 2}, headers=couple_auth)
    if guest and 'id' in guest:
        gid = guest['id']
        test_api('Guests - Update RSVP', f'/api/guests/{gid}', 'PATCH', {'rsvpStatus': 'Confirmed'}, headers=couple_auth)
        test_api('Guests - Delete Guest', f'/api/guests/{gid}', 'DELETE', headers=couple_auth)
    if rsvp_guest and 'id' in rsvp_guest:
        test_api('Guests - Cleanup Public RSVP', f"/api/guests/{rsvp_guest['id']}", 'DELETE', headers=couple_auth)

    # 7. WhatsApp Invite Generator (Authenticated)
    test_api('Guests - WhatsApp Invite (Hindu)', '/api/guests/whatsapp-invite', 'POST', {'guestName': 'Sharma Family', 'faith': 'Hindu'}, headers=couple_auth)
    test_api('Guests - WhatsApp Invite (Muslim)', '/api/guests/whatsapp-invite', 'POST', {'guestName': 'Khan Family', 'faith': 'Muslim'}, headers=couple_auth)
    test_api('Guests - WhatsApp Invite (Sikh)', '/api/guests/whatsapp-invite', 'POST', {'guestName': 'Gill Family', 'faith': 'Sikh'}, headers=couple_auth)
    test_api('Guests - WhatsApp Invite (Christian)', '/api/guests/whatsapp-invite', 'POST', {'guestName': 'Fernandes Family', 'faith': 'Christian'}, headers=couple_auth)

    # 8. Bookings Role Scoping & Quoted Formatting
    b_other = test_api('Bookings - Couple Inquiry (Other Vendor v1)', '/api/bookings', 'POST', {'vendorId': 'v1', 'vendorName': 'The Leela Palace Udaipur', 'eventDate': '2026-11-28'}, headers=couple_auth)
    b_wed = test_api('Bookings - Couple Inquiry (Wedmoire v8)', '/api/bookings', 'POST', {'vendorId': 'v8', 'vendorName': 'The Wedmoire Studio & Films', 'eventDate': '2026-11-28'}, headers=couple_auth)
    test_api(
        'Bookings - Vendor Role Scoping Excludes Other Vendors',
        '/api/bookings',
        'GET',
        headers=vendor_auth,
        assert_fn=lambda d: all(b.get('vendorId') == 'v8' or 'wedmoire' in (b.get('vendorName') or '').lower() for b in d) and len(d) >= 4
    )
    if b_wed and 'id' in b_wed:
        bid = b_wed['id']
        test_api('Bookings - Vendor Quote With ₹ Format', f'/api/bookings/{bid}/quote', 'POST', {'amount': '₹3,00,000', 'message': 'Special quote', 'validUntil': '2026-11-15'}, headers=vendor_auth, assert_fn=lambda d: d.get('booking', {}).get('quote', {}).get('amount') == 300000)
        test_api('Bookings - Couple Confirm Status', f'/api/bookings/{bid}/status', 'PATCH', {'status': 'confirmed'}, headers=couple_auth)
    if b_other and 'id' in b_other:
        expect_error('Security - Wrong Vendor Blocked From Quoting v1 (403)', f"/api/bookings/{b_other['id']}/quote", 403, 'POST', {'amount': 100000}, headers=vendor_auth)

    # 9. Reviews & Leads
    test_api('Community - Get Reviews', '/api/reviews', assert_fn=lambda d: len(d) >= 2)
    test_api('Community - Post New Review', '/api/reviews', 'POST', {'vendorName': 'Makeup By Jyoti Sing', 'rating': 5, 'title': 'Superb Bridal Glam', 'reviewText': 'Loved the airbrush finish!'}, assert_fn=lambda d: d.get('rating') == 5)
    test_api('Leads - Capture Genie Request', '/api/leads', 'POST', {'type': 'genie', 'name': 'Rhea & Kabir', 'phone': '9829012345', 'city': 'Udaipur'})
    test_api('Leads - Capture Inhouse Glam', '/api/leads', 'POST', {'type': 'inhouse', 'name': 'Pooja', 'phone': '9811011223', 'serviceType': 'SmartShaadi Glam'})
    test_api('Leads - Capture Newsletter', '/api/leads', 'POST', {'type': 'newsletter', 'email': 'bride@smartshaadi.com'})
    test_api('Leads - Admin Fetch Inbox', '/api/leads', 'GET', headers=admin_auth, assert_fn=lambda d: len(d) >= 3)

    # 10. Admin Governance, KYC & Escrow Release + Vendor Sync
    test_api('Admin - Get Governance Telemetry', '/api/admin/governance', 'GET', headers=admin_auth)
    test_api('Admin - Release Escrow Payout', '/api/admin/escrow/escrow-102/release', 'POST', headers=admin_auth, assert_fn=lambda d: d.get('escrow', {}).get('status') == 'Disbursed via HDFC Wire')
    test_api('Admin - Approve KYC Dossier', '/api/admin/kyc/kyc-1/approve', 'POST', headers=admin_auth, assert_fn=lambda d: d.get('kyc', {}).get('status') == 'Approved')
    test_api('Vendor - Fetch Synced Disbursements', '/api/admin/disbursements', 'GET', headers=vendor_auth, assert_fn=lambda d: any(e.get('id') == 'escrow-102' and e.get('status') == 'Disbursed via HDFC Wire' for e in d.get('disbursements', [])))

    # 11. AI Concierge
    test_api('AI - Budget Planner (Hindu)', '/api/ai/budget-planner', 'POST', {'totalBudget': 2500000, 'guestCount': 300, 'city': 'Jaipur', 'faith': 'Hindu'})
    test_api('AI - 3-Day Itinerary (Sikh)', '/api/ai/itinerary-generator', 'POST', {'faith': 'Sikh', 'coupleName': 'Harpreet & Simran'})
    test_api('AI - Ritual Advisor (Muslim Nikah)', '/api/ai/ask-pandit', 'POST', {'question': 'What is Mehr and how is it given?', 'faith': 'Muslim'})
    test_api('AI - Ritual Advisor (Christian)', '/api/ai/ask-pandit', 'POST', {'question': 'What are holy matrimony vows?', 'faith': 'Christian'})

    # 12. Shared Board
    test_api('Boards - Get Board', '/api/boards/royal-wedding-2026')
    test_api('Boards - Invite Member', '/api/boards/royal-wedding-2026/members', 'POST', {'email': 'uncle@family.com', 'role': 'Family Co-Host'})
    test_api('Boards - Post Note', '/api/boards/royal-wedding-2026/notes', 'POST', {'text': 'Smoke test note', 'author': 'Tester'})

    # 13. Digital Shagun & Gift Registry
    test_api('Shagun - Get Collection & QR', '/api/shagun')
    test_api('Shagun - Post Shagun Blessing', '/api/shagun', 'POST', {'guestName': 'Mama Ji', 'amount': 11000, 'blessing': 'Sada Sukhi Raho!'})

    # 14. Live Guest Photo Drop (including faceTag & DataURL image)
    test_api('Photos - Get Candid Gallery', '/api/photos')
    new_photo = test_api('Photos - Upload Candid With FaceTag', '/api/photos', 'POST', {'guestName': 'Friend Priya', 'caption': 'Royal Baraat!', 'imageUrl': 'data:image/png;base64,iVBORw0KGgo=', 'faceTag': 'Haldi & Phere'}, assert_fn=lambda d: d.get('faceTag') == 'Haldi & Phere')
    if new_photo and 'id' in new_photo:
        test_api('Photos - Like Photo', f"/api/photos/{new_photo['id']}/like", 'PATCH')

    # 15. Sangeet & DJ Playlist
    test_api('Playlist - Get Tracks Sorted by Votes', '/api/playlist')
    new_track = test_api('Playlist - Add Song Request', '/api/playlist', 'POST', {'title': 'Gallan Goodiyaan', 'artist': 'Shankar Mahadevan', 'category': 'Sangeet', 'requestedBy': 'Cousin Squad'})
    if new_track and 'id' in new_track:
        test_api('Playlist - Upvote Track', f"/api/playlist/{new_track['id']}/vote", 'PATCH')

    # 16. Seating & Dining Planner
    test_api('Tables - Get Floor Tables', '/api/tables')
    new_tbl = test_api('Tables - Create Dining Table', '/api/tables', 'POST', {'name': 'Table 9: VVIP Grandparents', 'capacity': 8, 'zone': 'Palace Terrace'})
    if new_tbl and 'id' in new_tbl:
        tbl_id = new_tbl['id']
        test_api('Tables - Assign Guest', f'/api/tables/{tbl_id}/assign', 'POST', {'guestName': 'Dadi Ji'})
        test_api('Tables - Unassign Guest', f'/api/tables/{tbl_id}/unassign', 'DELETE', {'guestName': 'Dadi Ji'})

finally:
    proc.terminate()
    proc.wait()

print('=== SMOKE TEST SUMMARY ===')
passed = 0
failed = 0
for k, v in results.items():
    status = v[0]
    if status == 'PASS':
        passed += 1
        print(f'PASS | {k} -> HTTP {v[1]}')
    else:
        failed += 1
        print(f'FAIL | {k} -> {v[1]}')
print(f'\nTOTAL: {passed} PASSED, {failed} FAILED')
sys.exit(1 if failed > 0 else 0)
