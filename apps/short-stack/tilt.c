#include <IOKit/IOKitLib.h>
#include <IOKit/hid/IOHIDLib.h>
#include <stdio.h>
#include <string.h>
static void sample(void *ctx, IOReturn err, void *sender, IOHIDReportType type, uint32_t id, uint8_t *data, CFIndex size){
    if(err || size!=22) return;
    int32_t xyz[3];
    memcpy(xyz,data+6,12);
    printf("%.5f %.5f %.5f\n",xyz[0]/65536.,xyz[1]/65536.,xyz[2]/65536.);
    fflush(stdout);
}
#include <unistd.h>
#include "wake.h"
int main(void){
    io_iterator_t it;
    if(IOServiceGetMatchingServices(kIOMainPortDefault, IOServiceMatching("AppleSPUHIDDevice"), &it)) return 1;
    io_service_t service;
    while((service=IOIteratorNext(it))){
        IOHIDDeviceRef dev=IOHIDDeviceCreate(NULL,service);
        IOObjectRelease(service);
        if(!dev || !IOHIDDeviceConformsTo(dev,65280,3)) continue;
        IOReturn result=IOHIDDeviceOpen(dev,0);
        if(result){fprintf(stderr,"Motion unavailable (%x)\n",result); return 2;}
        uint8_t buffer[128];
        IOHIDDeviceRegisterInputReportCallback(dev,buffer,sizeof buffer,sample,NULL);
        IOHIDDeviceScheduleWithRunLoop(dev,CFRunLoopGetCurrent(),kCFRunLoopDefaultMode);
        stream(); return 0;
    }
    return 1;
}
