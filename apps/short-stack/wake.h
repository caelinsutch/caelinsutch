#include <signal.h>
static volatile sig_atomic_t done;
static void stop(int sig){done=1;}
static io_service_t driver;
static void setMotion(int on){
    int interval=on*10000;
    CFNumberRef state=CFNumberCreate(NULL,kCFNumberIntType,&on);
    CFNumberRef rate=CFNumberCreate(NULL,kCFNumberIntType,&interval);
    IOReturn r=IORegistryEntrySetCFProperty(driver,CFSTR("SensorPropertyReportingState"),state);
    if(r) fprintf(stderr,"Motion request failed %x\n",r);
    else {
        IORegistryEntrySetCFProperty(driver,CFSTR("SensorPropertyPowerState"),state);
        IORegistryEntrySetCFProperty(driver,CFSTR("ReportInterval"),rate);
    }
    CFRelease(state); CFRelease(rate);
}
static void stream(void){
    io_iterator_t list;
    if(IOServiceGetMatchingServices(kIOMainPortDefault,IOServiceMatching("AppleSPUHIDDriver"),&list))return;
    while((driver=IOIteratorNext(list))){
        int usage=0, interval=-1;
        CFNumberRef u=IORegistryEntryCreateCFProperty(driver,CFSTR("PrimaryUsage"),NULL,0);
        CFNumberRef i=IORegistryEntryCreateCFProperty(driver,CFSTR("ReportInterval"),NULL,0);
        if(u)CFNumberGetValue(u,kCFNumberIntType,&usage);
        if(i)CFNumberGetValue(i,kCFNumberIntType,&interval);
        if(usage!=3)continue;
        signal(SIGTERM,stop);signal(SIGINT,stop);signal(SIGPIPE,stop);
        if(!interval)setMotion(1);
        while(!done && getppid()!=1)CFRunLoopRunInMode(kCFRunLoopDefaultMode,.1,false);
        if(!interval)setMotion(0);
        return;
    }
}
