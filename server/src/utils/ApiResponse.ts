class ApiResponse {
  success: boolean;
  message: string;
  data: any;

  constructor(success: boolean, message: string, data: any = null) {
    this.success = success;
    this.message = message;
    this.data = data;
  }

  static success(data: any, message: string = "Success") {
    return new ApiResponse(true, message, data);
  }

  static error(message: string, data: any = null) {
    return new ApiResponse(false, message, data);
  }
}

export default ApiResponse;
