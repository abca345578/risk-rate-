import requests
import sys
import json
from datetime import datetime

class TradeRiskAPITester:
    def __init__(self, base_url="https://compliance-check-hub.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.created_analysis_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}" if endpoint else self.base_url + "/"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")

            return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_hello_endpoint(self):
        """Test GET /api/ returns hello message"""
        return self.run_test(
            "Hello Endpoint",
            "GET",
            "",
            200
        )

    def test_analyze_company(self):
        """Test POST /api/analyze with company data"""
        test_data = {
            "company_name": "Tata International Ltd",
            "country": "India",
            "gst_number": "27AAGCT1234F1ZH",
            "iec_code": "0305012345",
            "business_description": "Leading export company dealing in steel products and machinery",
            "web_signals": "Strong online presence with positive reviews"
        }
        
        success, response = self.run_test(
            "Analyze Company",
            "POST",
            "analyze",
            200,
            data=test_data
        )
        
        if success and response:
            # Validate required fields
            required_fields = ['risk_percent', 'trust_rate', 'trust_key_points', 'analysis', 'id']
            missing_fields = [field for field in required_fields if field not in response]
            
            if missing_fields:
                print(f"❌ Missing required fields: {missing_fields}")
                return False, {}
            
            # Store the ID for other tests
            self.created_analysis_id = response.get('id')
            print(f"   Analysis ID: {self.created_analysis_id}")
            print(f"   Risk: {response.get('risk_percent')}%, Trust: {response.get('trust_rate')}%")
            
        return success, response

    def test_get_analyses_list(self):
        """Test GET /api/analyses returns list of past analyses"""
        success, response = self.run_test(
            "Get Analyses List",
            "GET",
            "analyses",
            200
        )
        
        if success and isinstance(response, list):
            print(f"   Found {len(response)} analyses")
            if len(response) > 0:
                first_analysis = response[0]
                required_list_fields = ['id', 'company_name', 'risk_percent', 'trust_rate', 'created_at']
                missing = [field for field in required_list_fields if field not in first_analysis]
                if missing:
                    print(f"❌ Missing fields in list item: {missing}")
                    return False, {}
        
        return success, response

    def test_get_single_analysis(self):
        """Test GET /api/analyses/{id} returns single analysis detail"""
        if not self.created_analysis_id:
            print("⚠️ Skipping - No analysis ID available")
            return True, {}
            
        success, response = self.run_test(
            "Get Single Analysis",
            "GET",
            f"analyses/{self.created_analysis_id}",
            200
        )
        
        if success and response:
            # Validate detailed fields
            detailed_fields = ['id', 'company_name', 'risk_percent', 'trust_rate', 'trust_key_points', 'analysis']
            missing = [field for field in detailed_fields if field not in response]
            if missing:
                print(f"❌ Missing detailed fields: {missing}")
                return False, {}
                
        return success, response

    def test_delete_analysis(self):
        """Test DELETE /api/analyses/{id} deletes analysis"""
        if not self.created_analysis_id:
            print("⚠️ Skipping - No analysis ID available")
            return True, {}
            
        success, response = self.run_test(
            "Delete Analysis",
            "DELETE",
            f"analyses/{self.created_analysis_id}",
            200
        )
        
        return success, response

    def test_get_nonexistent_analysis(self):
        """Test GET /api/analyses/{fake_id} returns 404"""
        fake_id = "nonexistent-id-12345"
        success, response = self.run_test(
            "Get Nonexistent Analysis (404 test)",
            "GET",
            f"analyses/{fake_id}",
            404
        )
        return success, response

def main():
    print("🚀 Starting Trade Risk Intelligence API Tests")
    print("=" * 50)
    
    # Setup
    tester = TradeRiskAPITester()
    
    # Run tests in sequence
    tests = [
        tester.test_hello_endpoint,
        tester.test_analyze_company,
        tester.test_get_analyses_list,
        tester.test_get_single_analysis,
        tester.test_delete_analysis,
        tester.test_get_nonexistent_analysis
    ]
    
    for test in tests:
        try:
            test()
        except Exception as e:
            print(f"❌ Test failed with exception: {e}")
            tester.tests_run += 1

    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("⚠️ Some tests failed!")
        return 1

if __name__ == "__main__":
    sys.exit(main())