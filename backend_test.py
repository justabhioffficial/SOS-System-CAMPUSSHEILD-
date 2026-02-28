#!/usr/bin/env python3

import requests
import json
import sys
from datetime import datetime

class CampusShieldTester:
    def __init__(self):
        # Use the public URL from frontend .env
        self.base_url = "https://safety-response-hub.preview.emergentagent.com/api"
        self.session = requests.Session()
        self.tests_run = 0
        self.tests_passed = 0
        self.user_id = None
        self.admin_id = None
        
    def log_test(self, test_name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ PASS: {test_name} {details}")
        else:
            print(f"❌ FAIL: {test_name} {details}")
        return success
        
    def test_health_check(self):
        """Test if API is accessible"""
        try:
            response = self.session.get(f"{self.base_url}/", timeout=10)
            success = response.status_code == 200
            return self.log_test(
                "API Health Check", 
                success, 
                f"Status: {response.status_code}"
            )
        except Exception as e:
            return self.log_test("API Health Check", False, f"Error: {str(e)}")
    
    def test_user_signup(self):
        """Test user registration"""
        user_data = {
            "name": "Test User",
            "email": f"test_{datetime.now().strftime('%H%M%S')}@test.com",
            "password": "testpass123",
            "phone": "1234567890",
            "age": 25,
            "address": "123 Test Street",
            "emergency_contacts": [
                {"name": "Emergency Contact", "phone": "9876543210", "relation": "Friend"}
            ]
        }
        
        try:
            response = self.session.post(
                f"{self.base_url}/auth/signup", 
                json=user_data,
                timeout=10
            )
            success = response.status_code == 200
            return self.log_test(
                "User Signup", 
                success, 
                f"Status: {response.status_code}, Response: {response.text[:100]}"
            )
        except Exception as e:
            return self.log_test("User Signup", False, f"Error: {str(e)}")
    
    def test_user_login(self):
        """Test user login"""
        # First create a user
        user_email = f"login_test_{datetime.now().strftime('%H%M%S')}@test.com"
        user_data = {
            "name": "Login Test User",
            "email": user_email,
            "password": "testpass123",
            "phone": "1234567890",
            "age": 25,
            "address": "123 Test Street",
            "emergency_contacts": []
        }
        
        try:
            # Register user first
            signup_response = self.session.post(
                f"{self.base_url}/auth/signup", 
                json=user_data,
                timeout=10
            )
            
            if signup_response.status_code != 200:
                return self.log_test("User Login Setup", False, "Failed to create test user")
            
            # Now test login
            login_data = {
                "email": user_email,
                "password": "testpass123"
            }
            
            response = self.session.post(
                f"{self.base_url}/auth/login",
                json=login_data,
                timeout=10
            )
            
            success = response.status_code == 200
            if success:
                response_data = response.json()
                self.user_id = response_data.get('user', {}).get('id')
                
            return self.log_test(
                "User Login", 
                success, 
                f"Status: {response.status_code}, User ID: {self.user_id}"
            )
        except Exception as e:
            return self.log_test("User Login", False, f"Error: {str(e)}")
    
    def test_admin_login(self):
        """Test admin login"""
        admin_data = {
            "email": "admin@campussheild.com",
            "password": "admin123",
            "secret_key": "secret_key_123"
        }
        
        try:
            response = self.session.post(
                f"{self.base_url}/auth/admin-login",
                json=admin_data,
                timeout=10
            )
            
            success = response.status_code == 200
            if success:
                response_data = response.json()
                self.admin_id = response_data.get('admin', {}).get('id')
                
            return self.log_test(
                "Admin Login", 
                success, 
                f"Status: {response.status_code}, Admin ID: {self.admin_id}"
            )
        except Exception as e:
            return self.log_test("Admin Login", False, f"Error: {str(e)}")
    
    def test_sos_trigger(self):
        """Test SOS functionality - requires user login"""
        if not self.user_id:
            return self.log_test("SOS Trigger", False, "No user logged in")
        
        sos_data = {
            "latitude": 40.7128,
            "longitude": -74.0060
        }
        
        try:
            response = self.session.post(
                f"{self.base_url}/sos/trigger",
                json=sos_data,
                timeout=10
            )
            
            success = response.status_code == 200
            return self.log_test(
                "SOS Trigger", 
                success, 
                f"Status: {response.status_code}"
            )
        except Exception as e:
            return self.log_test("SOS Trigger", False, f"Error: {str(e)}")
    
    def test_devices_simulation(self):
        """Test device simulation"""
        if not self.user_id:
            return self.log_test("Device Simulation", False, "No user logged in")
        
        try:
            response = self.session.post(
                f"{self.base_url}/devices/simulate",
                timeout=10
            )
            
            success = response.status_code == 200
            return self.log_test(
                "Device Simulation", 
                success, 
                f"Status: {response.status_code}"
            )
        except Exception as e:
            return self.log_test("Device Simulation", False, f"Error: {str(e)}")
    
    def test_ai_status(self):
        """Test AI status endpoint"""
        if not self.user_id:
            return self.log_test("AI Status", False, "No user logged in")
        
        try:
            response = self.session.get(
                f"{self.base_url}/ai/status",
                timeout=10
            )
            
            success = response.status_code == 200
            return self.log_test(
                "AI Status", 
                success, 
                f"Status: {response.status_code}"
            )
        except Exception as e:
            return self.log_test("AI Status", False, f"Error: {str(e)}")
    
    def test_admin_stats(self):
        """Test admin statistics"""
        if not self.admin_id:
            return self.log_test("Admin Stats", False, "No admin logged in")
        
        try:
            response = self.session.get(
                f"{self.base_url}/admin/stats",
                timeout=10
            )
            
            success = response.status_code == 200
            return self.log_test(
                "Admin Stats", 
                success, 
                f"Status: {response.status_code}"
            )
        except Exception as e:
            return self.log_test("Admin Stats", False, f"Error: {str(e)}")
    
    def run_all_tests(self):
        """Run all backend tests"""
        print("🔍 Starting Campus Shield Backend Tests")
        print("="*50)
        
        # Basic connectivity
        self.test_health_check()
        
        # Authentication tests
        self.test_user_signup()
        self.test_user_login()
        self.test_admin_login()
        
        # Feature tests (require login)
        self.test_sos_trigger()
        self.test_devices_simulation()
        self.test_ai_status()
        self.test_admin_stats()
        
        print("="*50)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All backend tests passed!")
            return True
        else:
            print("⚠️  Some backend tests failed!")
            return False

if __name__ == "__main__":
    tester = CampusShieldTester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)