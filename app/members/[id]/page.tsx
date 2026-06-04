import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft, Phone, Mail, MapPin, Droplets, Calendar, HandHelping,
  Edit, Heart, Cake, User, Briefcase, Users as UsersIcon,
} from 'lucide-react';
import { prisma } from '@/lib/db';
import Avatar from '@/components/Avatar';
import { fmtDate, formatPhone, age, monthDay } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function MemberDetailPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  const person = await prisma.person.findUnique({
    where: { id },
    include: {
      lifeGroup: true,
      overseer: true,
      household: { include: { members: true } },
      careNotes: { orderBy: { occurredOn: 'desc' } },
      prayerRequests: { orderBy: { createdAt: 'desc' } },
      visitorRecord: { include: { followUps: { orderBy: { createdAt: 'desc' } } } },
      attendance: {
        include: { event: true },
        orderBy: { event: { date: 'desc' } },
        take: 10,
      },
    },
  });
  if (!person) notFound();

  return (
    <div className="space-y-6">
      <Link href="/members" className="inline-flex items-center gap-1 text-sm text-navy-500 hover:text-navy-800"><ArrowLeft size={16}/> All members</Link>

      {/* Header */}
      <div className="card p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-6">
        <Avatar name={person.fullName} size="xl" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="h1 !text-3xl">{person.fullName}</h1>
            <span className={
              person.spiritualStage === 'Elder' ? 'chip-gold' :
              person.spiritualStage === 'Leader' || person.spiritualStage === 'MinistryLeader' ? 'chip-navy' :
              person.spiritualStage === 'NewBeliever' ? 'chip-green' : 'chip-gray'
            }>
              {person.spiritualStage}
            </span>
            <span className={person.status === 'Member' ? 'chip-green' : 'chip-gold'}>{person.status}</span>
          </div>
          <p className="mt-2 text-navy-500 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {person.gender && <span className="inline-flex items-center gap-1"><User size={14}/>{person.gender === 'F' ? 'Female' : 'Male'}</span>}
            {age(person.dateOfBirth) !== null && <span className="inline-flex items-center gap-1"><Cake size={14}/>{age(person.dateOfBirth)} years</span>}
            {person.occupation && <span className="inline-flex items-center gap-1"><Briefcase size={14}/>{person.occupation}</span>}
            {person.residentialArea && <span className="inline-flex items-center gap-1"><MapPin size={14}/>{person.residentialArea}</span>}
          </p>
        </div>
        <Link href={`/members/${person.id}/edit`} className="btn-outline self-stretch md:self-start">
          <Edit size={18} /> Edit profile
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: contact + church */}
        <div className="lg:col-span-1 space-y-6">
          <Card title="Contact">
            <Info icon={<Phone size={16}/>} label="Phone" value={formatPhone(person.phone)} />
            <Info icon={<Phone size={16}/>} label="Alt phone" value={formatPhone(person.altPhone)} />
            <Info icon={<Mail  size={16}/>} label="Email" value={person.email} />
            <Info icon={<MapPin size={16}/>} label="Address" value={person.address} />
          </Card>

          <Card title="Church">
            <Info icon={<Calendar size={16}/>} label="Joined" value={fmtDate(person.dateJoined)} />
            <Info icon={<HandHelping size={16}/>} label="Life Group" value={person.lifeGroup?.name} />
            <Info icon={<UsersIcon size={16}/>} label="Pastoral oversight" value={person.overseer?.fullName} />
            <Info icon={<HandHelping size={16}/>} label="Ministry" value={person.ministry} />
            <Info icon={<Droplets size={16}/>} label="Baptized" value={person.baptized ? `Yes${person.baptismDate ? ' · ' + fmtDate(person.baptismDate) : ''}` : 'Not yet'} />
            {person.previousChurch && <Info icon={<UsersIcon size={16}/>} label="Previous church" value={person.previousChurch} />}
          </Card>

          {person.household && (
            <Card title={`Household: ${person.household.name}`}>
              <ul className="space-y-2">
                {person.household.members.map(m => (
                  <li key={m.id} className="text-sm">
                    <Link href={`/members/${m.id}`} className="text-navy-800 hover:underline">{m.fullName}</Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        {/* Middle: attendance + notes */}
        <div className="lg:col-span-2 space-y-6">
          {person.pastoralNotes && (
            <Card title="Pastoral notes">
              <p className="text-sm text-navy-700 whitespace-pre-line">{person.pastoralNotes}</p>
            </Card>
          )}

          <Card
            title="Recent attendance"
            action={<span className="text-xs text-navy-500">Last 10 services</span>}
          >
            {person.attendance.length === 0 ? (
              <p className="muted text-sm">No attendance recorded yet.</p>
            ) : (
              <ul className="divide-y divide-navy-50">
                {person.attendance.map(a => (
                  <li key={a.id} className="py-2.5 flex items-center justify-between text-sm">
                    <span>{a.event.title || a.event.type}</span>
                    <span className="text-navy-500">{fmtDate(a.event.date)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Prayer requests" action={
            <Link href={`/care?personId=${person.id}`} className="text-sm text-navy-500 hover:text-navy-800">Add care note</Link>
          }>
            {person.prayerRequests.length === 0 ? (
              <p className="muted text-sm">No requests on file.</p>
            ) : (
              <ul className="divide-y divide-navy-50">
                {person.prayerRequests.map(pr => (
                  <li key={pr.id} className="py-2.5 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-navy-900 flex items-center gap-2"><Heart size={14} className="text-brick-500"/> {pr.title}</span>
                      <span className={pr.status === 'Answered' ? 'chip-green' : 'chip-gold'}>{pr.status}</span>
                    </div>
                    {pr.body && <p className="muted mt-1">{pr.body}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Care notes">
            {person.careNotes.length === 0 ? (
              <p className="muted text-sm">No care notes yet.</p>
            ) : (
              <ul className="divide-y divide-navy-50">
                {person.careNotes.map(c => (
                  <li key={c.id} className="py-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-navy-900">{c.title}</span>
                      <span className="chip-gray">{c.kind}</span>
                    </div>
                    {c.body && <p className="text-sm text-navy-700 mt-1">{c.body}</p>}
                    <p className="text-xs muted mt-1">{fmtDate(c.occurredOn)}{c.recordedBy ? ` · ${c.recordedBy}` : ''}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function Card({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="h3">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value?: React.ReactNode }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-1.5">
      <span className="text-navy-400 mt-0.5">{icon}</span>
      <div className="text-sm">
        <div className="text-xs uppercase tracking-wider text-navy-400">{label}</div>
        <div className="text-navy-800">{value}</div>
      </div>
    </div>
  );
}
