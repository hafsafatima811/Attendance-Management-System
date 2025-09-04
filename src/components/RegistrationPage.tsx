import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { User, GraduationCap } from 'lucide-react';
import heroImage from '@/assets/hero-blockchain-attendance.jpg';

const RegistrationPage: React.FC = () => {
  const [form, setForm] = useState({
    role: '',
    id: '',
    name: '',
    email: '',
    password: '',
    department: '',
    semester: '',
    subject: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.role || !form.id || !form.name || !form.email || !form.password) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }
    // TODO: Implement registration logic here
    toast({
      title: "Registration Successful",
      description: `Welcome, ${form.name}! You can now login.`,
    });
    // Optionally, redirect to login page
  };

  return (
    <div className="min-h-screen gradient-subtle">
      {/* Hero Section */}
      <div className="relative h-96 overflow-hidden">
        <img 
          src={heroImage} 
          alt="Blockchain Attendance System"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white">
            <h1 className="text-5xl font-bold mb-4">Register Account</h1>
            <p className="text-xl opacity-90">Faculty & Student Registration</p>
          </div>
        </div>
      </div>

      {/* Registration Section */}
      <div className="container mx-auto px-4 -mt-20 relative z-10">
        <div className="max-w-md mx-auto">
          <Card className="shadow-strong">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl gradient-primary bg-clip-text text-transparent">
                Registration
              </CardTitle>
              <CardDescription>
                Create your account to access the attendance system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select onValueChange={(value) => setForm(prev => ({ ...prev, role: value }))}>
                    <SelectTrigger className="transition-smooth">
                      <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="faculty">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          Faculty
                        </div>
                      </SelectItem>
                      <SelectItem value="student">
                        <div className="flex items-center gap-2">
                          <GraduationCap className="w-4 h-4" />
                          Student
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="id">User ID</Label>
                  <Input
                    id="id"
                    type="text"
                    placeholder="Enter your ID"
                    value={form.id}
                    onChange={(e) => setForm(prev => ({ ...prev, id: e.target.value }))}
                    className="transition-smooth"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                    className="transition-smooth"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
                    className="transition-smooth"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={(e) => setForm(prev => ({ ...prev, password: e.target.value }))}
                    className="transition-smooth"
                  />
                </div>

                {form.role === 'faculty' && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="department">Department</Label>
                      <Input
                        id="department"
                        type="text"
                        placeholder="Enter your department"
                        value={form.department}
                        onChange={(e) => setForm(prev => ({ ...prev, department: e.target.value }))}
                        className="transition-smooth"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="subject">Subject</Label>
                      <Input
                        id="subject"
                        type="text"
                        placeholder="Enter your subject"
                        value={form.subject}
                        onChange={(e) => setForm(prev => ({ ...prev, subject: e.target.value }))}
                        className="transition-smooth"
                      />
                    </div>
                  </>
                )}

                {form.role === 'student' && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="department">Department</Label>
                      <Input
                        id="department"
                        type="text"
                        placeholder="Enter your department"
                        value={form.department}
                        onChange={(e) => setForm(prev => ({ ...prev, department: e.target.value }))}
                        className="transition-smooth"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="semester">Semester</Label>
                      <Input
                        id="semester"
                        type="text"
                        placeholder="Enter your semester"
                        value={form.semester}
                        onChange={(e) => setForm(prev => ({ ...prev, semester: e.target.value }))}
                        className="transition-smooth"
                      />
                    </div>
                  </>
                )}

                <Button 
                  type="submit" 
                  className="w-full gradient-primary text-white hover:shadow-medium transition-smooth"
                >
                  Register
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RegistrationPage;