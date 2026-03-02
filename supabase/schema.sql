-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL CHECK (role IN ('admin', 'employee', 'client')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create services table
CREATE TABLE IF NOT EXISTS services (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2),
  duration_days INTEGER,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create other necessary tables for the application
CREATE TABLE IF NOT EXISTS projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  service_id UUID REFERENCES services(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  start_date DATE,
  end_date DATE,
  pending_status TEXT CHECK (pending_status IN ('pending', 'in_progress', 'review', 'completed', 'on_hold')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (Row Level Security)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
DROP POLICY IF EXISTS "Users can view relevant profiles" ON profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
CREATE POLICY "Users can view relevant profiles" ON profiles
  FOR SELECT USING (
    auth.uid() = id OR
    get_my_role() IN ('admin', 'employee') OR
    role = 'admin'
  );

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Create policies for services (public read access)
CREATE POLICY "Services are viewable by everyone" ON services
  FOR SELECT USING (true);

-- Create policies for projects
DROP POLICY IF EXISTS "Users can view projects they're involved in" ON projects;
CREATE POLICY "Users can view projects they're involved in" ON projects
  FOR SELECT USING (
    auth.uid() = client_id OR
    get_my_role() IN ('admin', 'employee')
  );

DROP POLICY IF EXISTS "Admins can create projects" ON projects;
CREATE POLICY "Admins can create projects" ON projects
  FOR INSERT WITH CHECK (get_my_role() = 'admin');

CREATE POLICY "Users can update their own projects" ON projects
  FOR UPDATE USING (auth.uid() = client_id);

DROP POLICY IF EXISTS "Admins and employees can update any project" ON projects;
CREATE POLICY "Admins and employees can update any project" ON projects
  FOR UPDATE USING (get_my_role() IN ('admin', 'employee'));

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name', 'client');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Helper function to avoid recursive RLS on profiles
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS text AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

-- (Policies moved up to clarify structure)

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for messages
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Create policies for messages
DROP POLICY IF EXISTS "Users can view their own messages" ON messages;
CREATE POLICY "Users can view their own messages" ON messages
  FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

DROP POLICY IF EXISTS "Users can send messages" ON messages;
CREATE POLICY "Users can send messages" ON messages
  FOR INSERT WITH CHECK (auth.uid() = sender_id);

DROP POLICY IF EXISTS "Users can update read status" ON messages;
CREATE POLICY "Users can update read status" ON messages
  FOR UPDATE USING (auth.uid() = receiver_id);

-- Create project_assignments table
CREATE TABLE IF NOT EXISTS project_assignments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  employee_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(project_id, employee_id)
);

-- Enable RLS for project_assignments
ALTER TABLE project_assignments ENABLE ROW LEVEL SECURITY;

-- Policies for project_assignments
DROP POLICY IF EXISTS "Users can view their own assignments" ON project_assignments;
CREATE POLICY "Users can view their own assignments" ON project_assignments
  FOR SELECT USING (
    employee_id = auth.uid() OR
    EXISTS (SELECT 1 FROM projects WHERE id = project_id AND client_id = auth.uid()) OR
    get_my_role() = 'admin'
  );

DROP POLICY IF EXISTS "Admins can manage assignments" ON project_assignments;
CREATE POLICY "Admins can manage assignments" ON project_assignments
  FOR ALL USING (get_my_role() = 'admin');

-- Create service_requests table
CREATE TABLE IF NOT EXISTS service_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  service_id UUID REFERENCES services(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for service_requests
ALTER TABLE service_requests ENABLE ROW LEVEL SECURITY;

-- Policies for service_requests
DROP POLICY IF EXISTS "Clients can view their own requests" ON service_requests;
CREATE POLICY "Clients can view their own requests" ON service_requests
  FOR SELECT USING (auth.uid() = client_id);

DROP POLICY IF EXISTS "Admins and employees can view all requests" ON service_requests;
CREATE POLICY "Admins and employees can view all requests" ON service_requests
  FOR SELECT USING (get_my_role() IN ('admin', 'employee'));

DROP POLICY IF EXISTS "Clients can create requests" ON service_requests;
CREATE POLICY "Clients can create requests" ON service_requests
  FOR INSERT WITH CHECK (auth.uid() = client_id);

DROP POLICY IF EXISTS "Admins can update requests" ON service_requests;
CREATE POLICY "Admins can update requests" ON service_requests
  FOR UPDATE USING (get_my_role() = 'admin');

-- Enable Realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER TABLE messages REPLICA IDENTITY FULL;
