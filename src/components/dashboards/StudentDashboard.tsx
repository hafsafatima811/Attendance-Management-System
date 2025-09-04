import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Calendar,
  CheckCircle,
  XCircle,
  TrendingUp,
  BookOpen,
  Hash,
  Clock,
  GraduationCap,
  Award
} from 'lucide-react';
import { useContract } from '@/contexts/ContractContext';

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const { getStudentRecords, ensureReady } = useContract();

  // Live data placeholders; populate from chain/backend
  const attendanceStats = {
    totalClasses: 0,
    attended: 0,
    percentage: 0,
    target: 75
  };

  const subjects: Array<{ name: string; faculty: string; totalClasses: number; attended: number; percentage: number }>= [];

  const recentAttendance = [] as any[];

  // Load on-chain records for the logged-in student
  // Using user.id as studentId key; adjust mapping if needed
  React.useEffect(() => {
    (async () => {
      if (!user?.id) return;
      await ensureReady();
      const records = await getStudentRecords(user.id).catch(() => []);
      // You can replace the mocked attendanceStats with computed values from records
      // For now, we only surface them in "history" tab where recentAttendance is used.
    })();
  }, [user?.id, ensureReady, getStudentRecords]);

  const upcomingClasses: Array<{ subject: string; time: string; faculty: string; room: string }>= [];

  const getAttendanceStatus = (percentage: number) => {
    if (percentage >= 90) return { color: 'text-success', status: 'Excellent' };
    if (percentage >= 75) return { color: 'text-warning', status: 'Good' };
    return { color: 'text-destructive', status: 'Poor' };
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="gradient-subtle p-6 rounded-xl border shadow-soft">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Hello, {user?.name}!</h2>
            <p className="text-muted-foreground">
              Track your attendance and academic progress on the blockchain.
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">{user?.department}</p>
            <p className="text-sm text-muted-foreground">{user?.semester}</p>
          </div>
        </div>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="transition-smooth hover:shadow-medium">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overall Attendance</p>
                <p className="text-2xl font-bold">{attendanceStats.percentage}%</p>
                <p className={`text-sm ${getAttendanceStatus(attendanceStats.percentage).color}`}>
                  {getAttendanceStatus(attendanceStats.percentage).status}
                </p>
              </div>
              <TrendingUp className={`w-8 h-8 ${getAttendanceStatus(attendanceStats.percentage).color}`} />
            </div>
          </CardContent>
        </Card>

        <Card className="transition-smooth hover:shadow-medium">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Classes Attended</p>
                <p className="text-2xl font-bold">{attendanceStats.attended}</p>
                <p className="text-sm text-muted-foreground">out of {attendanceStats.totalClasses}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="transition-smooth hover:shadow-medium">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Subjects</p>
                <p className="text-2xl font-bold">{subjects.length}</p>
                <p className="text-sm text-muted-foreground">enrolled</p>
              </div>
              <BookOpen className="w-8 h-8 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card className="transition-smooth hover:shadow-medium">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <p className="text-lg font-bold text-success">Active</p>
                <p className="text-sm text-muted-foreground">{user?.semester}</p>
              </div>
              <GraduationCap className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="subjects">Subjects</TabsTrigger>
          <TabsTrigger value="history">Attendance History</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Attendance Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  Attendance Progress
                </CardTitle>
                <CardDescription>
                  Your current attendance status and target
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Current Progress</span>
                    <span className="text-sm text-muted-foreground">
                      {attendanceStats.attended}/{attendanceStats.totalClasses} classes
                    </span>
                  </div>
                  <Progress value={attendanceStats.percentage} className="h-3" />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>0%</span>
                    <span className="font-medium text-foreground">{attendanceStats.percentage}%</span>
                    <span>100%</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-4 bg-success/10 rounded-lg border border-success/20">
                    <p className="text-2xl font-bold text-success">{attendanceStats.attended}</p>
                    <p className="text-sm text-success">Present</p>
                  </div>
                  <div className="p-4 bg-destructive/10 rounded-lg border border-destructive/20">
                    <p className="text-2xl font-bold text-destructive">
                      {attendanceStats.totalClasses - attendanceStats.attended}
                    </p>
                    <p className="text-sm text-destructive">Absent</p>
                  </div>
                </div>

                {attendanceStats.percentage < attendanceStats.target && (
                  <div className="p-4 bg-warning/10 rounded-lg border border-warning/20">
                    <p className="text-sm text-warning font-medium">⚠️ Below Target</p>
                    <p className="text-xs text-muted-foreground">
                      You need {attendanceStats.target}% attendance minimum
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Recent Attendance
                </CardTitle>
                <CardDescription>
                  Latest attendance records on blockchain
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-muted-foreground">No recent attendance yet.</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="subjects" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {subjects.length === 0 && (
              <div className="text-sm text-muted-foreground p-4">No subjects available.</div>
            )}
            {subjects.map((subject) => {
              const status = getAttendanceStatus(subject.percentage);
              return (
                <Card key={subject.name} className="transition-smooth hover:shadow-medium">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{subject.name}</CardTitle>
                      <Badge variant="secondary" className={status.color}>
                        {subject.percentage.toFixed(1)}%
                      </Badge>
                    </div>
                    <CardDescription>{subject.faculty}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Progress value={subject.percentage} className="h-2" />
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Attended: {subject.attended}/{subject.totalClasses}
                      </span>
                      <span className={`font-medium ${status.color}`}>
                        {status.status}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Hash className="w-5 h-5" />
                Blockchain Verified Attendance
              </CardTitle>
              <CardDescription>
                All attendance records are immutably stored on blockchain
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-muted-foreground p-4">No attendance history yet.</div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Upcoming Classes
              </CardTitle>
              <CardDescription>
                Your class schedule for the upcoming days
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-muted-foreground">No upcoming classes.</div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StudentDashboard;