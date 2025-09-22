'use client';

import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { User, Mail, Phone, MapPin, Calendar, Activity } from 'lucide-react';

export default function UserDashboardPage() {
  return (
    <PageContainer scrollable>
      <div className='space-y-4'>
        <div className='flex items-center justify-between'>
          <Heading
            title='User Dashboard'
            description='Manage your personal information and account settings'
          />
        </div>

        <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
          {/* User Profile Card */}
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Profile Information
              </CardTitle>
              <User className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='space-y-2'>
                <div className='flex items-center space-x-2'>
                  <User className='text-muted-foreground h-4 w-4' />
                  <span className='text-sm'>John Doe</span>
                </div>
                <div className='flex items-center space-x-2'>
                  <Mail className='text-muted-foreground h-4 w-4' />
                  <span className='text-sm'>john.doe@example.com</span>
                </div>
                <div className='flex items-center space-x-2'>
                  <Phone className='text-muted-foreground h-4 w-4' />
                  <span className='text-sm'>+1 (555) 123-4567</span>
                </div>
                <div className='flex items-center space-x-2'>
                  <MapPin className='text-muted-foreground h-4 w-4' />
                  <span className='text-sm'>New York, NY</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Status Card */}
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Account Status
              </CardTitle>
              <Activity className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='space-y-3'>
                <div className='flex items-center justify-between'>
                  <span className='text-muted-foreground text-sm'>Status</span>
                  <Badge variant='default'>Active</Badge>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-muted-foreground text-sm'>Plan</span>
                  <Badge variant='secondary'>Premium</Badge>
                </div>
                <div className='flex items-center space-x-2'>
                  <Calendar className='text-muted-foreground h-4 w-4' />
                  <span className='text-sm'>Member since Jan 2024</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions Card */}
          <Card>
            <CardHeader>
              <CardTitle className='text-sm font-medium'>
                Quick Actions
              </CardTitle>
              <CardDescription>Manage your account settings</CardDescription>
            </CardHeader>
            <CardContent className='space-y-2'>
              <Button
                variant='outline'
                size='sm'
                className='w-full justify-start'
              >
                <User className='mr-2 h-4 w-4' />
                Edit Profile
              </Button>
              <Button
                variant='outline'
                size='sm'
                className='w-full justify-start'
              >
                <Mail className='mr-2 h-4 w-4' />
                Change Email
              </Button>
              <Button
                variant='outline'
                size='sm'
                className='w-full justify-start'
              >
                <Activity className='mr-2 h-4 w-4' />
                View Activity
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity Section */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your recent actions and updates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              {[
                {
                  action: 'Profile updated',
                  timestamp: '2 hours ago',
                  description: 'Changed profile picture and bio'
                },
                {
                  action: 'Project created',
                  timestamp: '1 day ago',
                  description: 'Started new project: Mobile App Redesign'
                },
                {
                  action: 'Team joined',
                  timestamp: '3 days ago',
                  description: 'Joined the Design Team workspace'
                },
                {
                  action: 'Settings updated',
                  timestamp: '1 week ago',
                  description: 'Updated notification preferences'
                }
              ].map((activity, index) => (
                <div
                  key={index}
                  className='flex items-start space-x-3 border-b pb-3 last:border-b-0'
                >
                  <div className='bg-primary mt-2 h-2 w-2 rounded-full' />
                  <div className='flex-1 space-y-1'>
                    <p className='text-sm font-medium'>{activity.action}</p>
                    <p className='text-muted-foreground text-xs'>
                      {activity.description}
                    </p>
                    <p className='text-muted-foreground text-xs'>
                      {activity.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
